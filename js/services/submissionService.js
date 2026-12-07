/**
 * Activity Submission Service (Optional Google Sheets / Apps Script Logger)
 * - If `activitiesStudio.submissionEndpoint` is set in the active tenant config,
 *   posts activity submissions & certificate download confirmations ("Yes") cleanly.
 * - If no endpoint is configured yet, succeeds locally without blocking certificate generation.
 */

export async function recordActivitySubmission(endpoint, payload) {
  const url = String(endpoint || "").trim();
  if (!url) return { ok: true, mode: "local" };

  try {
    await fetch(url, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "submit",
        submittedAt: new Date().toISOString(),
        ...payload,
      }),
    });
    return { ok: true, mode: "sheets" };
  } catch (err) {
    console.warn("[submissionService] Sheet submission warning:", err);
    return { ok: false, mode: "sheets", error: err?.message };
  }
}

export async function recordCertificateDownload(endpoint, { certId, studentName, schoolName }) {
  const url = String(endpoint || "").trim();
  if (!url) return { ok: true, mode: "local" };

  try {
    await fetch(url, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "markDownloaded",
        certId,
        studentName,
        schoolName,
        certificateDownloaded: "Yes",
        downloadedAt: new Date().toISOString(),
      }),
    });
    return { ok: true, mode: "sheets" };
  } catch (err) {
    console.warn("[submissionService] Download tracking warning:", err);
    return { ok: false, mode: "sheets", error: err?.message };
  }
}
