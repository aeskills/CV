/**
 * Credentials Service Facade
 * Isolates UI views from data storage and enforces client-side rate limiting.
 *
 * Public API:
 *   - getSchools(query?, options?)
 *   - getClasses(schoolId, options?)
 *   - getStudents(schoolId, classId, query?, options?)   // NEVER returns credentials
 *   - getCredentials(studentId, options?)                 // Fetched on demand + rate-limited
 *   - getRateLimitStatus()
 */
import { getConfig, getActiveSlug } from "../config-loader.js";
import { createMockAdapter } from "./adapters/mockAdapter.js";
import { createSheetsAdapter } from "./adapters/sheetsAdapter.js";

let cachedAdapter = null;
let cachedAdapterKey = "";

function getAdapter() {
  const cfg = getConfig();
  const credCfg = cfg.credentials || {};
  const dataSource = credCfg.dataSource || "mock";
  const key = `${getActiveSlug()}::${dataSource}::${credCfg.sheetsEndpoint || ""}::${credCfg.mockDataBase || ""}`;

  if (cachedAdapter && cachedAdapterKey === key) {
    return cachedAdapter;
  }

  cachedAdapter =
    dataSource === "sheets"
      ? createSheetsAdapter({ sheetsEndpoint: credCfg.sheetsEndpoint })
      : createMockAdapter({ mockDataBase: credCfg.mockDataBase });
  cachedAdapterKey = key;
  return cachedAdapter;
}

/* --------------------------------------------------------------------------
   Client-Side Sliding-Window Rate Limiter (for credential reveals)
   -------------------------------------------------------------------------- */
function getStorageKey() {
  return `ae_cred_rl_${getActiveSlug()}`;
}

function readTimestamps(windowMs) {
  const now = Date.now();
  try {
    const raw = sessionStorage.getItem(getStorageKey());
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((ts) => typeof ts === "number" && now - ts < windowMs);
  } catch {
    return [];
  }
}

function writeTimestamps(list) {
  try {
    sessionStorage.setItem(getStorageKey(), JSON.stringify(list));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export class RateLimitError extends Error {
  constructor(message, retryAfterSeconds) {
    super(message);
    this.name = "RateLimitError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function getRateLimitStatus() {
  const rl = getConfig().credentials?.rateLimit || {};
  const max = Math.max(1, Number(rl.max) || 10);
  const windowMinutes = Math.max(1, Number(rl.windowMinutes) || 5);
  const windowMs = windowMinutes * 60 * 1000;
  const timestamps = readTimestamps(windowMs);
  const remaining = Math.max(0, max - timestamps.length);
  const retryAfterSeconds =
    remaining === 0 && timestamps.length > 0
      ? Math.max(1, Math.ceil((windowMs - (Date.now() - timestamps[0])) / 1000))
      : 0;

  return { max, windowMinutes, used: timestamps.length, remaining, retryAfterSeconds };
}

function consumeRateLimit() {
  const rl = getConfig().credentials?.rateLimit || {};
  const max = Math.max(1, Number(rl.max) || 10);
  const windowMinutes = Math.max(1, Number(rl.windowMinutes) || 5);
  const windowMs = windowMinutes * 60 * 1000;

  const timestamps = readTimestamps(windowMs);
  if (timestamps.length >= max) {
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (Date.now() - timestamps[0])) / 1000));
    const mins = Math.ceil(retryAfterSeconds / 60);
    throw new RateLimitError(
      `You have reached the lookup limit (${max} lookups per ${windowMinutes} min). Please try again in about ${mins} minute${mins === 1 ? "" : "s"}.`,
      retryAfterSeconds
    );
  }

  timestamps.push(Date.now());
  writeTimestamps(timestamps);
}

/* --------------------------------------------------------------------------
   Public Facade Methods
   -------------------------------------------------------------------------- */

export async function getSchools(query = "", options = {}) {
  return getAdapter().getSchools(query, options);
}

export async function getClasses(schoolId, options = {}) {
  if (!schoolId) return [];
  return getAdapter().getClasses(schoolId, options);
}

export async function getStudents(schoolId, classId, query = "", options = {}) {
  if (!schoolId || !classId) return [];
  return getAdapter().getStudents(schoolId, classId, query, options);
}

export async function getCredentials(studentId, options = {}) {
  if (!studentId) {
    throw new Error("A student must be selected first.");
  }
  consumeRateLimit();
  return getAdapter().getCredentials(studentId, options);
}
