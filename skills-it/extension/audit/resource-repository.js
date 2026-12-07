import {database} from '../db.js';
import {captureV2Links, verifyCaptureV2} from '../capture-v2.js';
import {
  isResourceId, isStorageTimestamp, scanSources, sourceError,
  sourceId, sourceTransaction, SourceRetentionError
} from './source-retention.js';

const MiB = 1024 * 1024;
const RESOURCE_LIMIT = 256 * MiB;
const MHTML_MIME = 'multipart/related';
const RESOURCE_KEYS = ['id', 'mime', 'bytes', 'blob', 'createdAt'];
const BLOB_SIZE = Object.getOwnPropertyDescriptor(Blob.prototype, 'size').get;
const BLOB_TYPE = Object.getOwnPropertyDescriptor(Blob.prototype, 'type').get;
const blobSize = blob => Reflect.apply(BLOB_SIZE, blob, []);
const blobType = blob => Reflect.apply(BLOB_TYPE, blob, []);
const fail = code => { throw new SourceRetentionError(code); };

function inspectResource(record, id) {
  if (!record || Object.getPrototypeOf(record) !== Object.prototype ||
      Object.keys(record).length !== RESOURCE_KEYS.length ||
      RESOURCE_KEYS.some(key => !Object.hasOwn(record, key)) ||
      record.id !== id || !isResourceId(id) || !isStorageTimestamp(record.createdAt) ||
      !Number.isSafeInteger(record.bytes) || record.bytes <= 0 ||
      typeof record.mime !== 'string' || !/^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/.test(record.mime)) {
    fail('AUDIT_RECORD_INVALID');
  }
  let size, type;
  try { size = blobSize(record.blob); type = blobType(record.blob); }
  catch { fail('AUDIT_RECORD_INVALID'); }
  if (size !== record.bytes || type !== record.mime) fail('AUDIT_RECORD_INVALID');
  return record;
}

async function digest(blob) {
  const bytes = await Blob.prototype.arrayBuffer.call(blob);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function withDatabase(action) {
  let db;
  try {
    db = await database();
    return await action(db);
  } catch (error) {
    throw sourceError(error);
  } finally {
    db?.close();
  }
}

function readInventory({tx, receive}, done) {
  const records = new Map();
  let bytes = 0;
  receive(tx.objectStore('resources').openCursor(), function next(cursor) {
    if (!cursor) { done({records, bytes}); return; }
    if (records.size === 10000) fail('AUDIT_LIMIT_EXCEEDED');
    const record = inspectResource(cursor.value, cursor.primaryKey);
    bytes += record.bytes;
    if (!Number.isSafeInteger(bytes)) fail('AUDIT_LIMIT_EXCEEDED');
    records.set(record.id, {id: record.id, bytes: record.bytes, createdAt: record.createdAt, mime: record.mime});
    cursor.continue();
  });
}

export async function prepareCheckpointPng(blob) {
  const bytes = blobSize(blob);
  if (blobType(blob) !== 'image/png' || bytes < 8 || bytes > 8 * MiB) fail('STORAGE_LIMIT');
  const signature = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
  if (![137,80,78,71,13,10,26,10].every((value,index) => value === signature[index])) fail('BAD_MESSAGE');
  const id = await digest(blob);
  const current = await readResource(id);
  if (current && (current.mime !== 'image/png' || current.bytes !== bytes)) fail('AUDIT_RECORD_INVALID');
  return {id,mime:'image/png',bytes,blob,createdAt:new Date().toISOString()};
}

export function addCheckpointPng(context, resource, done) {
  readInventory(context, inventory => {
    const existing = inventory.records.get(resource.id);
    if (existing && (existing.bytes !== resource.bytes || existing.mime !== resource.mime)) fail('AUDIT_RECORD_INVALID');
    if (inventory.bytes + (existing ? 0 : resource.bytes) > RESOURCE_LIMIT) fail('STORAGE_LIMIT');
    if (!existing) context.tx.objectStore('resources').add(resource);
    done();
  });
}

function selectOrphans(inventory, pins, protectedIds=new Set(), needed = Infinity) {
  const eligible = [...inventory.records.values()]
    .filter(record => !protectedIds.has(record.id) && !pins.has(record.id));
  eligible.sort((a, b) => a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 :
    a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  let freedBytes = 0;
  const keys = [];
  for (const record of eligible) {
    if (freedBytes >= needed) break;
    keys.push(record.id);
    freedBytes += record.bytes;
  }
  return {keys, freedBytes};
}

export async function collectUnusedResources() {
  return withDatabase(db => sourceTransaction(db, context => {
    scanSources(context, graph => {
      readInventory(context, inventory => {
        const {keys, freedBytes} = selectOrphans(inventory, graph.pinnedResources);
        const resources = context.tx.objectStore('resources');
        for (const key of keys) resources.delete(key);
        context.done({deleted: keys.length, freedBytes});
      });
    });
  }));
}

// The attachment and its digest become visible together. The existing capture
// is a source and stays byte-for-byte unchanged.
export async function addMhtmlAttachment(captureId, input) {
  try {
    sourceId(captureId);
    let bytes;
    try { bytes = blobSize(input); } catch { fail('BAD_MESSAGE'); }
    if (bytes === 0) fail('BAD_MESSAGE');
    if (bytes > 40 * MiB) fail('STORAGE_LIMIT');
    const blob = Blob.prototype.slice.call(input, 0, bytes, MHTML_MIME);
    const resourceId = await digest(blob);
    // Verify a pre-existing row before reuse. Concurrent producers only add
    // verified bytes for this digest, and GC can only remove the entire row.
    const stored = await readResource(resourceId);
    if (stored && (stored.bytes !== bytes || stored.mime !== MHTML_MIME)) fail('AUDIT_RECORD_INVALID');
    const createdAt = new Date().toISOString();
    const attachment = {id: crypto.randomUUID(), captureId, resourceId, kind: 'mhtml', createdAt, scope: 'whole-page'};
    const resource = {id: resourceId, mime: MHTML_MIME, bytes, blob, createdAt};
    return await withDatabase(db => sourceTransaction(db, context => {
      const {tx, receive, done} = context;
      receive(tx.objectStore('captures').get(captureId), capture => {
        if (capture === undefined) fail('AUDIT_REF_MISSING');
        if (capture?.schemaVersion !== 2 && (capture?.schemaVersion !== 1 || capture.derivedFromId != null))
          fail('AUDIT_UNSUPPORTED_SCHEMA');
        readInventory(context, inventory => {
          const existing = inventory.records.get(resourceId);
          if (existing && (existing.bytes !== bytes || existing.mime !== MHTML_MIME)) fail('AUDIT_RECORD_INVALID');
          const resources = tx.objectStore('resources');
          const publish = () => {
            if (!existing) resources.add(resource);
            tx.objectStore('attachments').add(attachment);
            done(Object.freeze(attachment));
          };
          const excess = inventory.bytes + (existing ? 0 : bytes) - RESOURCE_LIMIT;
          if (excess <= 0) { publish(); return; }
          scanSources(context, graph => {
            const {keys, freedBytes} = selectOrphans(inventory, graph.pinnedResources, new Set([resourceId]), excess);
            if (freedBytes < excess) fail('STORAGE_LIMIT');
            for (const key of keys) resources.delete(key);
            publish();
          });
        });
      });
    }));
  } catch (error) {
    throw sourceError(error);
  }
}

export async function readResource(id) {
  if (!isResourceId(id)) fail('BAD_MESSAGE');
  const record = await withDatabase(db => new Promise((resolve, reject) => {
    const tx = db.transaction('resources', 'readonly');
    const request = tx.objectStore('resources').get(id);
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error || new SourceRetentionError('JOB_INTERRUPTED'));
  }));
  if (record === undefined) return null;
  return verifyStoredResource(record,id);
}

export async function verifyStoredResource(record,id) {
  try {
    if(!record)fail('AUDIT_REF_MISSING');
    inspectResource(record, id);
    if (record.bytes > RESOURCE_LIMIT) fail('STORAGE_LIMIT');
    if (await digest(record.blob) !== id) fail('HASH_MISMATCH');
    return Object.freeze(record);
  } catch (error) {
    throw sourceError(error);
  }
}

export async function commitCaptureV2(bundle,{parentHash=null,assertActive=()=>{}}={}) {
  const record=await verifyCaptureV2(bundle.record);
  const links=captureV2Links(record);
  const incoming=new Map();
  for(const resource of bundle.resources) {
    const id=resource.id;
    if(!links.has(id))fail('BAD_MESSAGE');
    incoming.set(id,await verifyStoredResource(resource,id));
    await readResource(id);
  }
  await withDatabase(db=>sourceTransaction(db,context=>{
    const {tx,receive,done}=context;
    const captures=tx.objectStore('captures');
    const resources=tx.objectStore('resources');
    function publish() {
      readInventory(context,inventory=>{
        const added=[];
        for(const [id,link] of links) {
          const stored=inventory.records.get(id);
          const resource=stored||incoming.get(id);
          if(!resource)fail('AUDIT_REF_MISSING');
          if(resource.mime!==link.mime||(link.bytes!==null&&link.bytes!==resource.bytes))fail('AUDIT_RECORD_INVALID');
          if(!stored)added.push(resource);
        }
        const write=()=>{
          assertActive();
          for(const resource of added)resources.add(resource);
          captures.add(record);
          done();
        };
        const excess=inventory.bytes+added.reduce((sum,item)=>sum+item.bytes,0)-RESOURCE_LIMIT;
        if(excess<=0){write();return;}
        scanSources(context,graph=>{
          const {keys,freedBytes}=selectOrphans(inventory,graph.pinnedResources,new Set(links.keys()),excess);
          if(freedBytes<excess)fail('STORAGE_LIMIT');
          for(const key of keys)resources.delete(key);
          write();
        });
      });
    }
    if(record.derivedFromId)receive(captures.get(record.derivedFromId),parent=>{
      if(!parent||parent.schemaVersion!==2||parent.contentHash!==parentHash)fail('AUDIT_REF_MISSING');
      publish();
    });
    else publish();
  }));
  // A pointer failure cannot undo a committed record.
  await chrome.storage.local.set({latestCaptureId:record.id}).catch(()=>{});
  return record.id;
}
