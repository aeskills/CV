/**
 * Standalone Chinmaya Vidyalaya Credentials Portal (/getCredentials/)
 *  1. Student Credentials: State -> School -> Download Whole School Excel (.xlsx)
 *  2. Teacher Credentials: State -> School -> Teacher Number (1, 2, 3...) -> Copy Popup Modal
 */

const ADOBE_EXPRESS_URL = "https://new.express.adobe.com/";
const INDEX_URL = "./data/index.json";

const teacherSchoolCache = new Map();
let indexData = null;

/* ---------- Helpers ---------- */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatNumber(n) {
  return Number(n || 0).toLocaleString("en-IN");
}

function safeFileName(name) {
  return String(name || "School")
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

async function copyText(text) {
  const value = String(text ?? "");
  if (!value) return false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

let toastTimer = null;
function showToast(message, tone = "default") {
  const region = document.getElementById("toast-region");
  if (!region) return;
  region.innerHTML = "";
  const pill = document.createElement("div");
  pill.className = `toast-pill ${tone === "success" ? "is-success" : tone === "error" ? "is-error" : ""}`.trim();
  pill.textContent = message;
  region.appendChild(pill);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (pill.parentNode) pill.remove();
  }, 2800);
}

/* ---------- Reusable Searchable School Combobox ---------- */
function createSchoolCombobox({ inputEl, clearBtn, listboxEl, metaFormatter, onSelect }) {
  let options = [];
  let filtered = [];
  let selected = null;
  let activeIndex = -1;
  let isOpen = false;

  function setOptions(nextOptions, placeholderText) {
    options = Array.isArray(nextOptions) ? nextOptions : [];
    selected = null;
    activeIndex = -1;
    inputEl.value = "";
    inputEl.disabled = options.length === 0;
    inputEl.placeholder = placeholderText || (options.length ? "Search or select your school..." : "First select a State...");
    clearBtn.hidden = true;
    close();
    if (typeof onSelect === "function") onSelect(null);
  }

  function renderList(query = "") {
    const q = query.trim().toLowerCase();
    filtered = q
      ? options.filter(
          (sc) =>
            sc.name.toLowerCase().includes(q) ||
            (sc.code && sc.code !== "0" && sc.code.toLowerCase().includes(q))
        )
      : options.slice();

    listboxEl.innerHTML = "";
    if (!filtered.length) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "combo-empty";
      emptyLi.textContent = "No matching schools found in this state.";
      listboxEl.appendChild(emptyLi);
      activeIndex = -1;
      return;
    }

    filtered.forEach((sc, idx) => {
      const li = document.createElement("li");
      li.className = "combo-option";
      if (selected && selected.slug === sc.slug) li.classList.add("is-selected");
      if (idx === activeIndex) li.classList.add("is-active");
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", selected && selected.slug === sc.slug ? "true" : "false");

      const nameSpan = document.createElement("span");
      nameSpan.className = "combo-option-name";
      nameSpan.textContent = sc.name;

      const metaSpan = document.createElement("span");
      metaSpan.className = "combo-option-meta";
      metaSpan.textContent = metaFormatter(sc);

      li.appendChild(nameSpan);
      li.appendChild(metaSpan);

      li.addEventListener("mousedown", (e) => {
        e.preventDefault();
        choose(sc);
      });
      listboxEl.appendChild(li);
    });
  }

  function open(query = "") {
    if (inputEl.disabled) return;
    isOpen = true;
    inputEl.setAttribute("aria-expanded", "true");
    renderList(query);
    listboxEl.hidden = false;
  }

  function close() {
    isOpen = false;
    activeIndex = -1;
    inputEl.setAttribute("aria-expanded", "false");
    listboxEl.hidden = true;
  }

  function choose(school) {
    selected = school;
    inputEl.value = school ? school.name : "";
    clearBtn.hidden = !school;
    close();
    if (typeof onSelect === "function") onSelect(school);
  }

  inputEl.addEventListener("focus", () => {
    if (!inputEl.disabled) {
      open(selected && inputEl.value === selected.name ? "" : inputEl.value);
    }
  });

  inputEl.addEventListener("click", () => {
    if (!inputEl.disabled && !isOpen) {
      open(selected && inputEl.value === selected.name ? "" : inputEl.value);
    }
  });

  inputEl.addEventListener("input", () => {
    const val = inputEl.value;
    if (selected && val !== selected.name) {
      selected = null;
      if (typeof onSelect === "function") onSelect(null);
    }
    clearBtn.hidden = val.length === 0;
    activeIndex = 0;
    open(val);
  });

  inputEl.addEventListener("keydown", (e) => {
    if (!isOpen && (e.key === "ArrowDown" || e.key === "Enter")) {
      open("");
      return;
    }
    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length) {
        activeIndex = (activeIndex + 1) % filtered.length;
        renderList(selected && inputEl.value === selected.name ? "" : inputEl.value);
        listboxEl.children[activeIndex]?.scrollIntoView({ block: "nearest" });
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length) {
        activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
        renderList(selected && inputEl.value === selected.name ? "" : inputEl.value);
        listboxEl.children[activeIndex]?.scrollIntoView({ block: "nearest" });
      }
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && filtered[activeIndex]) {
        e.preventDefault();
        choose(filtered[activeIndex]);
      } else if (filtered.length === 1) {
        e.preventDefault();
        choose(filtered[0]);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  });

  clearBtn.addEventListener("click", () => {
    choose(null);
    inputEl.focus();
    open("");
  });

  document.addEventListener("click", (e) => {
    if (!inputEl.parentElement.contains(e.target)) {
      if (isOpen) {
        if (selected) inputEl.value = selected.name;
        close();
      }
    }
  });

  return {
    setOptions,
    getSelected: () => selected,
  };
}

/* ---------- Teacher Credentials Popup Modal ---------- */
let activeModalCleanup = null;

function closeModal() {
  if (typeof activeModalCleanup === "function") {
    activeModalCleanup();
    activeModalCleanup = null;
  }
}

function openTeacherCredentialsModal({ stateName, school, teacher }) {
  closeModal();

  const modalRoot = document.getElementById("modal-root");
  if (!modalRoot) return;
  const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  let passwordVisible = false;
  const maskedPassword = "•".repeat(Math.max(8, (teacher.pw || "").length));
  const schoolMeta =
    school.code && school.code !== "0"
      ? `${school.name} • ${stateName} • Code: ${school.code}`
      : `${school.name} • ${stateName}`;

  modalRoot.innerHTML = `
    <div class="modal-backdrop" data-close-modal="true"></div>
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="cred-modal-title">
      <div class="modal-header">
        <div>
          <span class="modal-badge">Teacher Credentials</span>
          <h3 class="modal-title" id="cred-modal-title">${escapeHtml(teacher.fn || `Teacher ${teacher.n}`)}</h3>
          <p class="modal-subtitle">${escapeHtml(schoolMeta)}</p>
        </div>
        <button type="button" class="modal-close-btn" id="cred-modal-close" aria-label="Close credentials popup">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <div class="modal-body">
        <div class="cred-value-box">
          <span class="cred-value-label">Login ID / Email</span>
          <div class="cred-value-row">
            <span class="cred-mono" id="cred-modal-id">${escapeHtml(teacher.id)}</span>
            <div class="cred-row-btns">
              <button type="button" class="copy-mini-btn" id="copy-id-btn">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                </svg>
                <span>Copy ID</span>
              </button>
            </div>
          </div>
        </div>

        <div class="cred-value-box">
          <span class="cred-value-label">Password</span>
          <div class="cred-value-row">
            <span class="cred-mono" id="cred-modal-pw">${escapeHtml(maskedPassword)}</span>
            <div class="cred-row-btns">
              <button type="button" class="copy-mini-btn" id="toggle-pw-btn" aria-pressed="false">
                <span id="toggle-pw-label">Show</span>
              </button>
              <button type="button" class="copy-mini-btn" id="copy-pw-btn">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                </svg>
                <span>Copy Password</span>
              </button>
            </div>
          </div>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-secondary-pill" id="copy-both-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
            <span>Copy Both</span>
          </button>
          <a
            class="btn-kesariya"
            href="${ADOBE_EXPRESS_URL}"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Login to Adobe Express</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M7 17L17 7"/><polyline points="7 7 17 7 17 17"/>
            </svg>
          </a>
        </div>
      </div>
    </div>
  `;

  modalRoot.hidden = false;
  document.body.style.overflow = "hidden";

  const closeBtn = modalRoot.querySelector("#cred-modal-close");
  const backdrop = modalRoot.querySelector("[data-close-modal='true']");
  const copyIdBtn = modalRoot.querySelector("#copy-id-btn");
  const copyPwBtn = modalRoot.querySelector("#copy-pw-btn");
  const copyBothBtn = modalRoot.querySelector("#copy-both-btn");
  const togglePwBtn = modalRoot.querySelector("#toggle-pw-btn");
  const togglePwLabel = modalRoot.querySelector("#toggle-pw-label");
  const pwDisplay = modalRoot.querySelector("#cred-modal-pw");

  function flashButton(btn, label) {
    const span = btn.querySelector("span");
    const prev = span ? span.textContent : "";
    btn.classList.add("is-copied");
    if (span) span.textContent = label;
    setTimeout(() => {
      btn.classList.remove("is-copied");
      if (span) span.textContent = prev;
    }, 1800);
  }

  copyIdBtn.addEventListener("click", async () => {
    const ok = await copyText(teacher.id);
    if (ok) {
      flashButton(copyIdBtn, "Copied!");
      showToast("Login ID copied to clipboard!", "success");
    } else {
      showToast("Unable to copy automatically. Please select and copy.", "error");
    }
  });

  copyPwBtn.addEventListener("click", async () => {
    const ok = await copyText(teacher.pw);
    if (ok) {
      flashButton(copyPwBtn, "Copied!");
      showToast("Password copied to clipboard!", "success");
    } else {
      showToast("Unable to copy automatically. Please select and copy.", "error");
    }
  });

  copyBothBtn.addEventListener("click", async () => {
    const formatted = `${teacher.fn} (${school.name}, ${stateName})\nLogin ID: ${teacher.id}\nPassword: ${teacher.pw}`;
    const ok = await copyText(formatted);
    if (ok) {
      showToast("Teacher ID & Password copied!", "success");
    } else {
      showToast("Unable to copy automatically.", "error");
    }
  });

  togglePwBtn.addEventListener("click", () => {
    passwordVisible = !passwordVisible;
    pwDisplay.textContent = passwordVisible ? teacher.pw : maskedPassword;
    togglePwLabel.textContent = passwordVisible ? "Hide" : "Show";
    togglePwBtn.setAttribute("aria-pressed", String(passwordVisible));
  });

  function onKeyDown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
    }
  }

  closeBtn.addEventListener("click", closeModal);
  backdrop.addEventListener("click", closeModal);
  document.addEventListener("keydown", onKeyDown);

  requestAnimationFrame(() => closeBtn.focus());

  activeModalCleanup = () => {
    document.removeEventListener("keydown", onKeyDown);
    modalRoot.hidden = true;
    modalRoot.innerHTML = "";
    document.body.style.overflow = "";
    if (previouslyFocused && document.contains(previouslyFocused)) {
      previouslyFocused.focus();
    }
  };
}

/* ---------- Initialize Standalone Credentials Portal ---------- */
function populateStateSelect(selectEl, states, filterPredicate) {
  selectEl.innerHTML = "";
  const defaultOpt = document.createElement("option");
  defaultOpt.value = "";
  defaultOpt.textContent = "Choose a State...";
  selectEl.appendChild(defaultOpt);

  states.forEach((st) => {
    const validSchools = st.schools.filter(filterPredicate);
    if (!validSchools.length) return;
    const opt = document.createElement("option");
    opt.value = st.name;
    opt.textContent = `${st.name} (${validSchools.length} ${validSchools.length === 1 ? "School" : "Schools"})`;
    selectEl.appendChild(opt);
  });

  selectEl.disabled = false;
}

function setupStudentSection(states) {
  const stateSelect = document.getElementById("student-state-select");
  const schoolInput = document.getElementById("student-school-input");
  const schoolClear = document.getElementById("student-school-clear");
  const schoolListbox = document.getElementById("student-school-listbox");
  const downloadPanel = document.getElementById("student-download-panel");
  const summarySchool = document.getElementById("student-summary-school");
  const summarySub = document.getElementById("student-summary-sub");
  const summaryCount = document.getElementById("student-summary-count");
  const downloadBtn = document.getElementById("student-download-btn");
  const downloadBtnLabel = document.getElementById("student-download-btn-label");
  const resetBtn = document.getElementById("student-reset-btn");

  let selectedStateName = "";
  let selectedSchool = null;

  const schoolCombo = createSchoolCombobox({
    inputEl: schoolInput,
    clearBtn: schoolClear,
    listboxEl: schoolListbox,
    metaFormatter: (sc) => `${formatNumber(sc.studentCount)} Students`,
    onSelect: (school) => {
      selectedSchool = school;
      if (!school) {
        downloadPanel.hidden = true;
        return;
      }
      summarySchool.textContent = school.name;
      summarySub.textContent =
        school.code && school.code !== "0"
          ? `${selectedStateName} • School Code: ${school.code}`
          : selectedStateName;
      summaryCount.textContent = `${formatNumber(school.studentCount)} Student Accounts`;
      downloadBtnLabel.textContent = `Download ${school.name} Student Credentials (.xlsx)`;
      downloadPanel.hidden = false;
    },
  });

  populateStateSelect(stateSelect, states, (sc) => sc.studentCount > 0);

  stateSelect.addEventListener("change", () => {
    selectedStateName = stateSelect.value;
    const stateObj = states.find((s) => s.name === selectedStateName);
    const schools = stateObj ? stateObj.schools.filter((sc) => sc.studentCount > 0) : [];
    schoolCombo.setOptions(
      schools,
      schools.length ? `Search among ${schools.length} schools in ${selectedStateName}...` : "First select a State..."
    );
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      selectedStateName = "";
      selectedSchool = null;
      stateSelect.value = "";
      schoolCombo.setOptions([], "First select a State...");
      downloadPanel.hidden = true;
      showToast("Student selection cleared.");
    });
  }

  downloadBtn.addEventListener("click", async () => {
    if (!selectedSchool) return;
    const originalLabel = downloadBtnLabel.textContent;
    downloadBtn.disabled = true;
    downloadBtnLabel.textContent = "Preparing Excel file...";

    try {
      const fileUrl = `./data/students/${encodeURIComponent(selectedSchool.slug)}.xlsx`;
      const resp = await fetch(fileUrl, { cache: "no-store" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${safeFileName(selectedSchool.name)}_Student_Credentials.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
      if (typeof window.gtag === "function") {
        window.gtag("event", "student_credentials_download", {
          state: selectedStateName,
          school_name: selectedSchool.name,
          student_count: selectedSchool.studentCount,
        });
      }
      showToast(
        `Downloaded credentials for ${selectedSchool.name} (${formatNumber(selectedSchool.studentCount)} students)!`,
        "success"
      );
    } catch {
      showToast("Unable to download Excel file. Please try again.", "error");
    } finally {
      downloadBtn.disabled = false;
      downloadBtnLabel.textContent = originalLabel;
    }
  });
}

function parseTeacherNumber(raw) {
  const cleaned = String(raw ?? "").trim();
  if (!cleaned) return null;
  const match = cleaned.match(/^(?:teacher\s*)?0*(\d+)$/i);
  if (!match) return NaN;
  const num = Number.parseInt(match[1], 10);
  return Number.isFinite(num) && num >= 1 ? num : NaN;
}

function setupTeacherSection(states) {
  const form = document.getElementById("teacher-lookup-form");
  const stateSelect = document.getElementById("teacher-state-select");
  const schoolInput = document.getElementById("teacher-school-input");
  const schoolClear = document.getElementById("teacher-school-clear");
  const schoolListbox = document.getElementById("teacher-school-listbox");
  const numInput = document.getElementById("teacher-number-input");
  const submitBtn = document.getElementById("teacher-submit-btn");
  const submitLabel = document.getElementById("teacher-submit-label");
  const rangeHint = document.getElementById("teacher-range-hint");
  const errorBox = document.getElementById("teacher-error");
  const resetBtn = document.getElementById("teacher-reset-btn");

  let selectedStateName = "";
  let selectedSchool = null;

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = false;
  }

  const schoolCombo = createSchoolCombobox({
    inputEl: schoolInput,
    clearBtn: schoolClear,
    listboxEl: schoolListbox,
    metaFormatter: (sc) => `${formatNumber(sc.teacherCount)} Teachers`,
    onSelect: (school) => {
      selectedSchool = school;
      clearError();
      if (!school) {
        numInput.value = "";
        numInput.disabled = true;
        submitBtn.disabled = true;
        rangeHint.classList.remove("is-active");
        rangeHint.textContent = "Select a State and School first to see the available Teacher number range.";
        return;
      }
      numInput.disabled = false;
      submitBtn.disabled = false;
      numInput.placeholder = `Enter 1 to ${school.teacherCount}`;
      rangeHint.classList.add("is-active");
      rangeHint.textContent = `Available for ${school.name}: Teacher 1 to Teacher ${school.teacherCount} (enter 1–${school.teacherCount}).`;
      numInput.focus();
    },
  });

  populateStateSelect(stateSelect, states, (sc) => sc.teacherCount > 0);

  stateSelect.addEventListener("change", () => {
    selectedStateName = stateSelect.value;
    clearError();
    const stateObj = states.find((s) => s.name === selectedStateName);
    const schools = stateObj ? stateObj.schools.filter((sc) => sc.teacherCount > 0) : [];
    schoolCombo.setOptions(
      schools,
      schools.length ? `Search among ${schools.length} schools in ${selectedStateName}...` : "First select a State..."
    );
  });

  numInput.addEventListener("input", () => {
    clearError();
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      selectedStateName = "";
      selectedSchool = null;
      stateSelect.value = "";
      schoolCombo.setOptions([], "First select a State...");
      numInput.value = "";
      numInput.disabled = true;
      numInput.placeholder = "e.g. 1, 2, 3...";
      submitBtn.disabled = true;
      rangeHint.classList.remove("is-active");
      rangeHint.textContent = "Select a State and School first to see the available Teacher number range.";
      clearError();
      showToast("Teacher selection cleared.");
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    if (!selectedStateName) {
      showError("Please select your State first.");
      stateSelect.focus();
      return;
    }
    if (!selectedSchool) {
      showError("Please select your School first.");
      schoolInput.focus();
      return;
    }

    const num = parseTeacherNumber(numInput.value);
    if (num === null) {
      showError(`Please enter your Teacher Number (1 to ${selectedSchool.teacherCount}).`);
      numInput.focus();
      return;
    }
    if (Number.isNaN(num) || num < 1 || num > selectedSchool.teacherCount) {
      showError(
        `${selectedSchool.name} has Teacher 1 to Teacher ${selectedSchool.teacherCount}. Please enter a number between 1 and ${selectedSchool.teacherCount}.`
      );
      numInput.focus();
      return;
    }

    submitBtn.disabled = true;
    submitLabel.textContent = "Fetching...";

    try {
      let schoolPayload = teacherSchoolCache.get(selectedSchool.slug);
      if (!schoolPayload) {
        const url = `./data/teachers/${encodeURIComponent(selectedSchool.slug)}.json`;
        const resp = await fetch(url, { cache: "no-store" });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        schoolPayload = await resp.json();
        teacherSchoolCache.set(selectedSchool.slug, schoolPayload);
      }

      const teacher = (schoolPayload.teachers || []).find((t) => Number(t.n) === num);
      if (!teacher) {
        showError(`Teacher ${num} was not found for ${selectedSchool.name}.`);
        return;
      }

      if (typeof window.gtag === "function") {
        window.gtag("event", "teacher_credentials_lookup", {
          state: selectedStateName,
          school_name: selectedSchool.name,
        });
      }

      openTeacherCredentialsModal({
        stateName: selectedStateName,
        school: selectedSchool,
        teacher,
      });
    } catch {
      showError("Unable to load teacher credentials right now. Please try again.");
    } finally {
      submitBtn.disabled = false;
      submitLabel.textContent = "Get Credentials";
    }
  });
}

async function boot() {
  const statusEl = document.getElementById("portal-status");
  try {
    const resp = await fetch(INDEX_URL, { cache: "no-store" });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    indexData = await resp.json();
    const states = Array.isArray(indexData.states) ? indexData.states : [];
    setupStudentSection(states);
    setupTeacherSection(states);
  } catch {
    if (statusEl) {
      statusEl.textContent = "Unable to load the credentials directory. Please refresh the page.";
      statusEl.hidden = false;
    }
  }
}

boot();
