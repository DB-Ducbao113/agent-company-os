/**
 * Exact-origin audit policy repository. Enabling a policy does not grant a
 * browser permission; the authorized worker use-case must check that first.
 * Importing this module does not access Chrome, DOM, network, or storage.
 */
export const SITE_POLICY_STORAGE_KEY = 'analysisSitePolicies';
export const SITE_POLICY_SCHEMA_VERSION = 1;

export class SitePolicyError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'SitePolicyError';
    this.code = code;
  }
}

function fail(code, message) {
  throw new SitePolicyError(code, message);
}

/** Return URL.origin only; never retain a page path, query, or fragment. */
export function normalizeOrigin(input) {
  if (typeof input !== 'string' || !input.trim()) {
    fail('INVALID_ORIGIN', 'An absolute HTTP(S) URL is required.');
  }
  let url;
  try {
    url = new URL(input);
  } catch {
    fail('INVALID_ORIGIN', 'An absolute HTTP(S) URL is required.');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    fail('INVALID_ORIGIN', 'Only HTTP(S) origins are supported.');
  }
  // A syntactically empty userinfo (https://@host) is still a credential input.
  // Special HTTP URL parsing treats backslashes as slashes.
  const parsedInput = input.replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, '')
    .replace(/[\t\n\r]/g, '');
  const afterScheme = parsedInput.replace(/^[a-z][a-z\d+.-]*:/i, '')
    .replace(/\\/g, '/').replace(/^\/+/, '');
  const authority = afterScheme.split(/[/?#]/, 1)[0];
  if (url.username || url.password || authority.includes('@')) {
    fail('INVALID_ORIGIN', 'URL credentials are not allowed.');
  }
  if (!url.hostname || url.hostname.includes('*') || url.origin === 'null') {
    fail('INVALID_ORIGIN', 'A concrete HTTP(S) host is required.');
  }
  return url.origin;
}

/**
 * Chrome permission and registration scope deliberately covers all ports of
 * this scheme/hostname. Application authorization must use normalizeOrigin.
 */
export function hostPatternForOrigin(input) {
  const url = new URL(normalizeOrigin(input));
  return url.protocol + '//' + url.hostname + '/*';
}

/** Ports on the same scheme/hostname intentionally share one registration. */
export async function registrationIdForOrigin(input) {
  const pattern = hostPatternForOrigin(input);
  const subtle = globalThis.crypto?.subtle;
  if (!subtle || typeof subtle.digest !== 'function') {
    fail('HASH_UNAVAILABLE', 'SHA-256 is unavailable in this environment.');
  }
  let digest;
  try {
    digest = await subtle.digest('SHA-256', new TextEncoder().encode(pattern));
  } catch {
    fail('HASH_UNAVAILABLE', 'Could not calculate the registration identifier.');
  }
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  return 'rl-audit-' + hex;
}

function isObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function hasExactKeys(value, expected) {
  const keys = Object.keys(value);
  return keys.length === expected.length && expected.every(key => Object.hasOwn(value, key));
}

function isUtcTimestamp(value) {
  if (typeof value !== 'string') return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
}

function timestampFromClock(now) {
  let value;
  try {
    value = now();
  } catch {
    fail('INVALID_CLOCK', 'The policy clock did not return a valid UTC timestamp.');
  }
  const supported = value instanceof Date ||
    (typeof value === 'number' && Number.isFinite(value)) ||
    isUtcTimestamp(value);
  if (!supported) {
    fail('INVALID_CLOCK', 'The policy clock did not return a valid UTC timestamp.');
  }
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  if (!Number.isFinite(date.getTime())) {
    fail('INVALID_CLOCK', 'The policy clock did not return a valid UTC timestamp.');
  }
  return date.toISOString();
}

function immutablePolicy(policy) {
  return Object.freeze({
    origin: policy.origin,
    enabled: true,
    registrationId: policy.registrationId,
    updatedAt: policy.updatedAt,
  });
}

function immutableList(sites) {
  return Object.freeze(sites.map(immutablePolicy));
}

async function validateStoredRecord(value) {
  if (!isObject(value)) {
    fail('INVALID_SITE_POLICY_STORAGE', 'The site policy record is malformed.');
  }
  if (value.schemaVersion !== SITE_POLICY_SCHEMA_VERSION) {
    fail('UNSUPPORTED_SITE_POLICY_SCHEMA', 'The site policy schema is unsupported.');
  }
  if (!hasExactKeys(value, ['schemaVersion', 'sites']) || !Array.isArray(value.sites)) {
    fail('INVALID_SITE_POLICY_STORAGE', 'The site policy record is malformed.');
  }
  const sites = [];
  const origins = new Set();
  for (const entry of value.sites) {
    if (!isObject(entry) || !hasExactKeys(entry, ['origin', 'enabled', 'registrationId', 'updatedAt'])) {
      fail('INVALID_SITE_POLICY_STORAGE', 'A stored site policy is malformed.');
    }
    // Snapshot primitives before awaiting a digest, including with test adapters.
    const {origin, enabled, registrationId, updatedAt} = entry;
    let canonical;
    try {
      canonical = normalizeOrigin(origin);
    } catch {
      fail('INVALID_SITE_POLICY_STORAGE', 'A stored policy origin is invalid.');
    }
    if (canonical !== origin || origins.has(origin) || enabled !== true ||
        typeof registrationId !== 'string' || !/^rl-audit-[a-f0-9]{64}$/.test(registrationId) ||
        !isUtcTimestamp(updatedAt)) {
      fail('INVALID_SITE_POLICY_STORAGE', 'A stored site policy is invalid.');
    }
    if (registrationId !== await registrationIdForOrigin(origin)) {
      fail('INVALID_SITE_POLICY_STORAGE', 'A stored registration identifier is invalid.');
    }
    origins.add(origin);
    sites.push({origin, enabled, registrationId, updatedAt});
  }
  sites.sort((left, right) => left.origin < right.origin ? -1 : left.origin > right.origin ? 1 : 0);
  return sites;
}

/**
 * storage follows the Promise-based chrome.storage.local get/set interface.
 * now returns a Date, finite epoch milliseconds, or canonical UTC ISO string.
 * One controller owns the worker's policy mutations; Chrome storage has no CAS,
 * so cross-controller/cross-process writers must not mutate this key directly.
 */
export function createSitePolicyStore(options = {}) {
  if (!isObject(options)) {
    fail('STORAGE_UNAVAILABLE', 'Site policy controller options are invalid.');
  }
  const storage = Object.hasOwn(options, 'storage') ? options.storage : globalThis.chrome?.storage?.local;
  const now = Object.hasOwn(options, 'now') ? options.now : () => new Date();
  if (!storage || typeof storage.get !== 'function' || typeof storage.set !== 'function') {
    fail('STORAGE_UNAVAILABLE', 'A Promise-based site policy storage adapter is required.');
  }
  if (typeof now !== 'function') {
    fail('INVALID_CLOCK', 'The policy clock must be a function.');
  }
  let queue = Promise.resolve();
  function enqueue(operation) {
    const result = queue.then(operation);
    // A rejected operation must not poison later reads or mutations.
    queue = result.catch(() => {});
    return result;
  }

  async function read() {
    let result;
    try {
      result = await storage.get(SITE_POLICY_STORAGE_KEY);
    } catch {
      fail('SITE_POLICY_READ_FAILED', 'Could not read the site policy record.');
    }
    if (!isObject(result)) {
      fail('INVALID_SITE_POLICY_STORAGE', 'The storage adapter returned an invalid result.');
    }
    if (!Object.hasOwn(result, SITE_POLICY_STORAGE_KEY)) return [];
    return validateStoredRecord(result[SITE_POLICY_STORAGE_KEY]);
  }

  async function write(sites) {
    // Write this key only. Never replace another feature's storage keys.
    try {
      await storage.set({
        [SITE_POLICY_STORAGE_KEY]: {
          schemaVersion: SITE_POLICY_SCHEMA_VERSION,
          sites: sites.map(policy => ({...policy})),
        },
      });
    } catch {
      fail('SITE_POLICY_WRITE_FAILED', 'Could not save the site policy record.');
    }
  }

  return Object.freeze({
    list() {
      return enqueue(async () => immutableList(await read()));
    },
    get(input) {
      return enqueue(async () => {
        const origin = normalizeOrigin(input);
        const policy = (await read()).find(site => site.origin === origin);
        return policy ? immutablePolicy(policy) : null;
      });
    },
    setEnabled(input, enabled) {
      return enqueue(async () => {
        if (typeof enabled !== 'boolean') {
          fail('INVALID_ENABLED', 'The enabled flag must be a boolean.');
        }
        const origin = normalizeOrigin(input);
        const sites = await read();
        const index = sites.findIndex(site => site.origin === origin);
        if (!enabled) {
          if (index !== -1) {
            sites.splice(index, 1);
            await write(sites);
          }
          return null;
        }
        if (index !== -1) return immutablePolicy(sites[index]);
        const policy = {
          origin,
          enabled: true,
          registrationId: await registrationIdForOrigin(origin),
          updatedAt: timestampFromClock(now),
        };
        sites.push(policy);
        sites.sort((left, right) => left.origin < right.origin ? -1 : left.origin > right.origin ? 1 : 0);
        await write(sites);
        return immutablePolicy(policy);
      });
    },
  });
}
