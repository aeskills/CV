/**
 * Mock Credential Adapter
 * Reads separated JSON fixtures from /data/mock/ (or config.credentials.mockDataBase):
 *   - schools.json
 *   - classes.json
 *   - students.json       (contains directory fields ONLY — never passwords)
 *   - credentials.json    (fetched on demand only via getCredentials(studentId))
 */

const SIMULATED_DELAY_MS = 180;

function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true }
    );
  });
}

export function createMockAdapter(options = {}) {
  const basePath = String(options.mockDataBase || "data/mock").replace(/\/+$/, "");

  let schoolsCache = null;
  let classesCache = null;
  let studentsCache = null;

  async function fetchJson(fileName, { cache = "default", signal } = {}) {
    const url = new URL(`${basePath}/${fileName}`, window.location.href).href;
    const response = await fetch(url, { cache, signal });
    if (!response.ok) {
      throw new Error(`Unable to load ${fileName} (HTTP ${response.status})`);
    }
    return response.json();
  }

  return {
    async getSchools(query = "", { signal } = {}) {
      await delay(SIMULATED_DELAY_MS, signal);
      if (!schoolsCache) {
        schoolsCache = await fetchJson("schools.json", { signal });
      }
      const q = String(query || "").trim().toLowerCase();
      if (!q) return [...schoolsCache];

      return schoolsCache.filter((school) => {
        const hay = `${school.name || ""} ${school.code || ""} ${school.district || ""}`.toLowerCase();
        return hay.includes(q);
      });
    },

    async getClasses(schoolId, { signal } = {}) {
      await delay(SIMULATED_DELAY_MS, signal);
      if (!classesCache) {
        classesCache = await fetchJson("classes.json", { signal });
      }
      return classesCache.filter((cls) => cls.schoolId === schoolId);
    },

    async getStudents(schoolId, classId, query = "", { signal } = {}) {
      await delay(SIMULATED_DELAY_MS, signal);
      if (!studentsCache) {
        studentsCache = await fetchJson("students.json", { signal });
      }

      const q = String(query || "").trim().toLowerCase();
      return studentsCache
        .filter((stu) => stu.schoolId === schoolId && stu.classId === classId)
        .filter((stu) => {
          if (!q) return true;
          const nameMatch = String(stu.name || "").toLowerCase().includes(q);
          const rollMatch = String(stu.rollNumber || "").toLowerCase().includes(q);
          return nameMatch || rollMatch;
        })
        // Explicitly project safe directory fields only (no credentials ever included here)
        .map(({ id, schoolId: sId, classId: cId, name, rollNumber, grade, section }) => ({
          id,
          schoolId: sId,
          classId: cId,
          name,
          rollNumber,
          grade,
          section,
        }));
    },

    async getCredentials(studentId, { signal } = {}) {
      await delay(SIMULATED_DELAY_MS + 60, signal);
      // Always fetch fresh with no-store so credentials are never cached by browser or SW
      const map = await fetchJson("credentials.json", { cache: "no-store", signal });
      const record = map[studentId];
      if (!record) {
        throw new Error("No credentials were found for the selected student.");
      }
      return {
        studentId: String(record.studentId || ""),
        password: String(record.password || ""),
      };
    },
  };
}
