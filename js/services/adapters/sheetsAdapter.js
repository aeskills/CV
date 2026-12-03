/**
 * Google Sheets / Apps Script Credential Adapter (Stubbed for Live Deployments)
 * ============================================================================
 * Expected Google Apps Script Web App endpoint contract:
 *   GET <sheetsEndpoint>?action=schools&q=<query>
 *     -> { ok: true, data: [{ id, name, code, district }] }
 *
 *   GET <sheetsEndpoint>?action=classes&schoolId=<schoolId>
 *     -> { ok: true, data: [{ id, schoolId, grade, section, label, studentCount }] }
 *
 *   GET <sheetsEndpoint>?action=students&schoolId=<schoolId>&classId=<classId>&q=<query>
 *     -> { ok: true, data: [{ id, schoolId, classId, name, rollNumber, grade, section }] }
 *     (IMPORTANT: Apps Script MUST NOT return password or studentId columns in this action!)
 *
 *   GET <sheetsEndpoint>?action=credentials&studentId=<studentId>
 *     -> { ok: true, data: { studentId, password } }
 *
 * TODOs for connecting your production Google Sheet:
 *   1. Create tabs: Schools, Classes, Students, Credentials (see README for column headers).
 *   2. Deploy an Apps Script Web App ("Execute as: Me", "Who has access: Anyone")
 *      returning ContentService.createTextOutput(JSON.stringify(...)).setMimeType(JSON).
 *   3. Paste the deployed Web App URL into `credentials.sheetsEndpoint` in your tenant config
 *      and switch `credentials.dataSource` from "mock" to "sheets".
 *   4. Optional: Add a shared tenant token or server-side rate-limit check inside doGet(e).
 */

const REQUEST_TIMEOUT_MS = 12000;

export function createSheetsAdapter(options = {}) {
  const endpoint = String(options.sheetsEndpoint || "").trim();

  async function request(params = {}, { signal } = {}) {
    if (!endpoint) {
      throw new Error(
        "Google Sheets endpoint is not configured. Set credentials.sheetsEndpoint in your tenant config."
      );
    }

    const url = new URL(endpoint);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    if (signal) {
      signal.addEventListener("abort", () => controller.abort(), { once: true });
    }

    try {
      // TODO: If your Apps Script requires POST with text/plain to avoid CORS preflight,
      // replace this GET call with a POST request carrying JSON.stringify(params).
      const response = await fetch(url.href, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Credential service returned HTTP ${response.status}`);
      }

      const payload = await response.json();
      if (payload && payload.ok === false) {
        throw new Error(payload.error || "Unable to complete credential lookup.");
      }
      return payload?.data ?? payload;
    } catch (err) {
      if (err.name === "AbortError") {
        throw new Error("The credential service timed out. Please try again.");
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return {
    async getSchools(query = "", opts = {}) {
      const data = await request({ action: "schools", q: query }, opts);
      return Array.isArray(data) ? data : [];
    },

    async getClasses(schoolId, opts = {}) {
      const data = await request({ action: "classes", schoolId }, opts);
      return Array.isArray(data) ? data : [];
    },

    async getStudents(schoolId, classId, query = "", opts = {}) {
      const data = await request({ action: "students", schoolId, classId, q: query }, opts);
      if (!Array.isArray(data)) return [];
      // Defensive projection: strip any credential fields even if backend accidentally sends them
      return data.map(({ id, schoolId: sId, classId: cId, name, rollNumber, grade, section }) => ({
        id,
        schoolId: sId,
        classId: cId,
        name,
        rollNumber,
        grade,
        section,
      }));
    },

    async getCredentials(studentId, opts = {}) {
      const data = await request({ action: "credentials", studentId }, opts);
      if (!data || !data.studentId) {
        throw new Error("No credentials were found for the selected student.");
      }
      return {
        studentId: String(data.studentId),
        password: String(data.password || ""),
      };
    },
  };
}
