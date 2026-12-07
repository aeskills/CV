/**
 * Activity Submission Service (Google Sheets / Apps Script Logger)
 * - Uses standard CORS-safelisted text/plain POST (no preflight) to Google Apps Script,
 *   following the 302 redirect cleanly and reading the JSON confirmation.
 * - Falls back automatically to mode: "no-cors" if a strict network proxy strips CORS headers.
 * - If no endpoint is configured, succeeds locally without blocking certificate generation.
 */

async function postToAppsScript(url, data) {
  const body = JSON.stringify(data);

  // 1. Primary path: CORS POST (Google Apps Script ContentService sends Access-Control-Allow-Origin: *)
  try {
    const res = await fetch(url, {
      method: "POST",
      mode: "cors",
      redirect: "follow",
      cache: "no-store",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body,
    });
    const text = await res.text();
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
    if (res.ok && (!parsed || parsed.ok !== false)) {
      return { ok: true, mode: "sheets", data: parsed };
    }
    console.warn("[submissionService] Apps Script returned error:", res.status, text);
    return { ok: false, mode: "sheets", error: parsed?.error || `HTTP ${res.status}` };
  } catch (corsErr) {
    // 2. Fallback path: opaque no-cors POST (e.g. restrictive school firewall / proxy)
    try {
      await fetch(url, {
        method: "POST",
        mode: "no-cors",
        redirect: "follow",
        cache: "no-store",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body,
      });
      return { ok: true, mode: "sheets-opaque" };
    } catch (fallbackErr) {
      console.warn("[submissionService] Sheet submission failed:", corsErr, fallbackErr);
      return { ok: false, mode: "sheets", error: fallbackErr?.message || corsErr?.message };
    }
  }
}

export async function recordActivitySubmission(endpoint, payload) {
  const url = String(endpoint || "").trim();
  if (!url) return { ok: true, mode: "local" };

  return postToAppsScript(url, {
    action: "submit",
    submittedAt: new Date().toISOString(),
    ...payload,
  });
}

export async function recordCertificateDownload(endpoint, { certId, studentName, schoolName }) {
  const url = String(endpoint || "").trim();
  if (!url) return { ok: true, mode: "local" };

  return postToAppsScript(url, {
    action: "markDownloaded",
    certId,
    studentName,
    schoolName,
    certificateDownloaded: "Yes",
    downloadedAt: new Date().toISOString(),
  });
}
