/** Production audit foundation. Domain capabilities are registered by their owners. */
import * as jobs from './jobs.js';
import {AuditControlError, createAuditController} from './control.js';
import {createChromeAuditSession} from './control-session.js';
import {createChromeSourceGuard} from './source-guard.js';
import {createAuditRouter} from './router.js';
import {createSitePolicyStore,normalizeOrigin,hostPatternForOrigin} from './site-policy.js';
import {createSiteControl} from './site-control.js';
import {createSiteRegistration, INVENTORY_FILES} from './site-registration.js';
import {createSiteLifecycle} from './site-lifecycle.js';
import {createEphemeralAnalysisStore} from './ephemeral-analysis.js';
import {classifyAuditSender} from './protocol.js';
import {projectPageAnalysis} from './page-analysis.js';
import {rebuildRecommendations, RULE_VERSION} from './rebuild-recommendations.js';
import {createAuditRecordCapabilities} from './record-controls.js';
import {createObservationCapabilities, interruptOriginObservations} from './observation-runtime.js';
import {createMotionReviewCapabilities} from './motion-review-runtime.js';

const PLAN_PORT = 'rl-audit-scan-plan-v1';

async function sendScanPlan(port, controller, extensionId) {
  const abort = new AbortController();
  const disconnect = () => abort.abort();
  port.onDisconnect.addListener(disconnect);
  let plan = null;
  try {
    const sender = classifyAuditSender(port.sender, extensionId);
    if (sender.ok && sender.actor.kind === 'content' && controller.planAuto) {
      const {tabId, windowId, documentId, origin} = sender.actor;
      plan = await controller.planAuto({tabId, windowId, documentId, expectedOrigin: origin}, abort.signal);
    }
  } catch {
    // Refusals and unavailable bindings never grant collection.
  } finally {
    port.onDisconnect.removeListener(disconnect);
    try { port.postMessage({plan}); } catch {}
    try { port.disconnect(); } catch {}
  }
}

const inventoryFactory = Object.freeze({
  prepare({draft, recordId, receivedAt}) {
    if (draft.schemaVersion !== 1 || !['inventory-v1', 'detectors-v1'].includes(draft.detectorVersion) ||
        draft.ruleVersion !== 'none' ||
        ['id', 'createdAt', 'contentHash'].some(key => Object.hasOwn(draft, key)) ||
        ['regions', 'evidence', 'findings', 'recommendations'].some(key =>
          !Array.isArray(draft[key]) || (draft.detectorVersion === 'inventory-v1' && draft[key].length !== 0)) ||
        draft.recommendations.length !== 0) {
      throw new AuditControlError('BAD_MESSAGE');
    }
    const prepared = {...draft, id: recordId, createdAt: receivedAt};
    if (draft.detectorVersion === 'inventory-v1') return prepared;
    const {recordWithoutContentHash: record} = projectPageAnalysis(prepared);
    return {...record, ruleVersion: RULE_VERSION, recommendations: rebuildRecommendations(record)};
  }
});

function checkSignal(signal){
  if(signal?.aborted){
    const error=new Error('Audit operation interrupted.');
    error.code='JOB_INTERRUPTED';throw error;
  }
}

function deliverManualGrant(scripting, sourceGuard) {
  return async ({binding, ...grant}, signal) => {
    await sourceGuard.assertBinding(binding, signal);
    const target = {tabId: binding.tabId, documentIds: [binding.documentId]};
    let response;
    try {
      await scripting.executeScript({target, world: 'ISOLATED', files: INVENTORY_FILES});
      checkSignal(signal);
      response = await scripting.executeScript({
        target, world: 'ISOLATED',
        args: [JSON.stringify({...grant, expectedOrigin: binding.expectedOrigin})],
        func: serialized => {
          const input = JSON.parse(serialized);
          if (window !== window.top || location.origin !== input.expectedOrigin) return false;
          const scanner = globalThis[Symbol.for('rebuild-lens.inventory-collector.v1')];
          return scanner?.acceptManual(document, input) === true;
        }
      });
    } catch {
      checkSignal(signal);
      await sourceGuard.assertBinding(binding, signal);
      throw new AuditControlError('OPERATION_NOT_READY');
    }
    checkSignal(signal);
    if (response?.length !== 1 || response[0].documentId !== binding.documentId || response[0].frameId !== 0 ||
        response[0].result !== true) throw new AuditControlError('OPERATION_NOT_READY');
  };
}

export function createChromeAuditRuntime({chromeApi=globalThis.chrome}={}){
  let controller, capabilities, registration;
  try{
    const policies=createSitePolicyStore({storage:chromeApi.storage.local});
    const session=createChromeAuditSession({chromeApi});
    const sourceGuard=createChromeSourceGuard({chromeApi});
    const siteAuthority=Object.freeze({async isAllowed(origin,signal){
      checkSignal(signal);
      if(normalizeOrigin(origin)!==origin)return false;
      const policy=await policies.get(origin);checkSignal(signal);
      if(policy?.enabled!==true)return false;
      const permitted=await chromeApi.permissions.contains({origins:[hostPatternForOrigin(origin)]});
      checkSignal(signal);return permitted===true;
    }});
    const resultSink = createEphemeralAnalysisStore({
      storage: chromeApi.storage.session,
      async isCurrent({tabId, windowId, documentId, expectedOrigin, analysisMode}, signal) {
        const manual = analysisMode === 'manual';
        if (!manual && !await siteAuthority.isAllowed(expectedOrigin, signal)) return false;
        try {
          await sourceGuard.assertBinding({tabId, windowId, documentId, expectedOrigin}, signal);
        } catch (error) {
          if (error.code === 'STALE_DOCUMENT' || error.code === 'PERMISSION_REVOKED') return false;
          throw error;
        }
        return manual || siteAuthority.isAllowed(expectedOrigin, signal);
      }
    });
    controller=createAuditController({
      jobs, session, sourceGuard, siteAuthority, analysisFactory: inventoryFactory, resultSink,
      deliverManualGrantToBootstrap: deliverManualGrant(chromeApi.scripting, sourceGuard)
    });
    const lifecycle=createSiteLifecycle({chromeApi,siteAuthority});
    registration=createSiteRegistration({chromeApi,policies,sourceGuard,siteAuthority,lifecycle});
    const background = operation => { void operation.catch(()=>{}); };
    const setSite = createSiteControl({policies, permissions:chromeApi.permissions, jobs, registration, lifecycle});
    capabilities = {...createAuditRecordCapabilities(resultSink),
      ...createMotionReviewCapabilities(),
      ...createObservationCapabilities({chromeApi,store:resultSink,sourceGuard}), async SET_ANALYSIS_SITE(context) {
      const result = await setSite(context);
      if (!result.enabled) {
        background(resultSink.prunePublished({revokedOrigin: result.origin}));
        background(interruptOriginObservations(chromeApi,result.origin));
      }
      return result;
    }};
    const reconcile = () => {
      background(registration.restore());
      background(lifecycle.reconcile());
      background(resultSink.prunePublished());
    };
    chromeApi.permissions.onAdded.addListener(reconcile);
    chromeApi.permissions.onRemoved.addListener(reconcile);
    chromeApi.tabs.onUpdated.addListener((tabId,change) => {
      if (change.status === 'loading' || typeof change.url === 'string') background(lifecycle.navigation(tabId,change));
      if (change.status === 'complete') background(resultSink.prunePublished({tabId}));
    });
    const forget = tabId => {
      background(lifecycle.forget(tabId));
      background(resultSink.prunePublished({tabId}));
    };
    chromeApi.tabs.onRemoved.addListener(forget);
    chromeApi.tabs.onReplaced.addListener((added,removed) => forget(removed));
    reconcile();
  }catch{
    // Keep classification/validation active when a platform dependency cannot initialize.
    controller=Object.freeze({});
  }
  const router=createAuditRouter({extensionId:chromeApi.runtime.id,controller,capabilities});
  return Object.freeze({
    dispatch:router.dispatch,
    acceptBootstrap:port=>{
      if (port.name === PLAN_PORT) void sendScanPlan(port, controller, chromeApi.runtime.id);
      else if (registration) void registration.acceptBootstrap(port);
    }
  });
}
