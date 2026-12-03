/**
 * Student Login View (#/student/login)
 * Renders:
 *   1. Page header + 2-column Video Walkthrough card
 *   2. Interactive 3-step Credential Lookup flow (ONLY when config.credentials.enabled is true):
 *        Step 1: School search combobox (SearchableSelect, debounced)
 *        Step 2: Class & Section selector (skeletons + Back / Start Over)
 *        Step 3: Student search by Name type-ahead OR Roll Number (no credentials loaded)
 *        -> Click student -> on-demand getCredentials(studentId) with rate-limiting
 *        -> Reveal Modal (Student ID, masked Password, Show/Hide, Copy ID, Copy Password, Toast, Close)
 *   3. Editable "Steps to Log In" list
 *
 * When credentials.enabled === false, displays ONLY the tutorial video and login steps.
 */
import { el, debounce, sanitizeUrl } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { copyToClipboard } from "../utils/clipboard.js";
import { t } from "../config-loader.js";
import { renderVideoPlayer } from "../components/VideoPlayer.js";
import { createSearchableSelect } from "../components/SearchableSelect.js";
import { createSkeletonGrid, createSkeletonRows } from "../components/Skeleton.js";
import { openModal } from "../components/Modal.js";
import { showToast } from "../components/Toast.js";
import {
  getSchools,
  getClasses,
  getStudents,
  getCredentials,
  RateLimitError,
} from "../services/credentialsService.js";

function renderLoginStepsCard(steps = [], heading, subtitle) {
  if (!Array.isArray(steps) || steps.length === 0) return null;

  return el("section", { className: "section-card", "aria-labelledby": "student-steps-heading" }, [
    el("h2", { id: "student-steps-heading", className: "section-title", text: heading || "Steps to Log In" }),
    subtitle ? el("p", { className: "section-desc", text: subtitle }) : null,
    el(
      "ol",
      { className: "steps-list" },
      steps.map((step, index) =>
        el("li", { className: "step-item" }, [
          el("span", { className: "step-num", "aria-hidden": "true", text: String(index + 1) }),
          el("div", {}, [
            el("strong", { text: step.title || `Step ${index + 1}` }),
            step.description ? el("p", { text: step.description }) : null,
          ]),
        ])
      )
    ),
  ]);
}

function openCredentialsModal({ student, school, cls, credentials, adobeExpressUrl }) {
  let isPasswordVisible = false;
  const maskedValue = "•".repeat(Math.max(8, Math.min(14, (credentials.password || "").length || 10)));

  const idDisplay = el("div", {
    className: "credential-display",
    "aria-label": "Student ID",
    text: credentials.studentId,
  });

  const copyIdBtn = el(
    "button",
    {
      type: "button",
      className: "btn btn-secondary btn-sm",
      onClick: async () => {
        const ok = await copyToClipboard(credentials.studentId);
        showToast(ok ? "Student ID copied!" : "Unable to copy Student ID.", {
          type: ok ? "success" : "error",
        });
      },
    },
    [icon("copy", 15), "Copy ID"]
  );

  const pwDisplay = el("div", {
    className: "credential-display is-masked",
    "aria-label": "Password",
    text: maskedValue,
  });

  const togglePwBtn = el(
    "button",
    {
      type: "button",
      className: "btn btn-secondary btn-sm",
      "aria-pressed": "false",
      "aria-label": "Show password",
    },
    [icon("eye", 16), el("span", { text: "Show" })]
  );

  togglePwBtn.addEventListener("click", () => {
    isPasswordVisible = !isPasswordVisible;
    pwDisplay.textContent = isPasswordVisible ? credentials.password : maskedValue;
    pwDisplay.classList.toggle("is-masked", !isPasswordVisible);
    togglePwBtn.setAttribute("aria-pressed", String(isPasswordVisible));
    togglePwBtn.setAttribute("aria-label", isPasswordVisible ? "Hide password" : "Show password");
    togglePwBtn.innerHTML = "";
    togglePwBtn.appendChild(icon(isPasswordVisible ? "eyeOff" : "eye", 16));
    togglePwBtn.appendChild(el("span", { text: isPasswordVisible ? "Hide" : "Show" }));
  });

  const copyPwBtn = el(
    "button",
    {
      type: "button",
      className: "btn btn-secondary btn-sm",
      onClick: async () => {
        const ok = await copyToClipboard(credentials.password);
        showToast(ok ? "Password copied!" : "Unable to copy password.", {
          type: ok ? "success" : "error",
        });
      },
    },
    [icon("copy", 15), "Copy Password"]
  );

  let modalHandle = null;
  const closeBtn = el("button", {
    type: "button",
    className: "btn btn-secondary btn-pill",
    text: t("close", "Close"),
    onClick: () => modalHandle?.close(),
  });

  const body = el("div", { className: "credentials-modal-body" }, [
    el("div", { className: "student-name-banner" }, [
      el("strong", { text: student.name }),
      el("span", {
        text: `Roll No. ${student.rollNumber} • ${cls.label || `${cls.grade} - ${cls.section}`} • ${school.name}`,
      }),
    ]),
    el("div", { className: "credential-field" }, [
      el("span", { className: "field-label", text: "Student ID" }),
      el("div", { className: "credential-row" }, [idDisplay, copyIdBtn]),
    ]),
    el("div", { className: "credential-field" }, [
      el("span", { className: "field-label", text: "Password" }),
      el("div", { className: "credential-row" }, [pwDisplay, togglePwBtn, copyPwBtn]),
    ]),
    el("div", { className: "credential-modal-actions" }, [
      el(
        "a",
        {
          className: "btn btn-primary btn-pill",
          href: sanitizeUrl(adobeExpressUrl, "https://new.express.adobe.com/"),
          target: "_blank",
          rel: "noopener noreferrer",
        },
        ["Open Adobe Express", icon("externalLink", 16)]
      ),
      closeBtn,
    ]),
  ]);

  modalHandle = openModal({
    badge: "Student Credentials",
    title: "Your Adobe Express Login",
    body,
    size: "md",
  });
}

function buildCredentialsFlow(config) {
  const credCfg = config.credentials || {};
  const expressUrl = config.brand?.adobeExpressUrl || "https://new.express.adobe.com/";

  const state = {
    step: 1,
    school: null,
    cls: null,
    searchMode: "name", // "name" | "roll"
    studentQuery: "",
  };

  let schoolSelectHandle = null;
  let activeAbort = null;
  let debouncedStudentSearch = null;

  const stepBarHost = el("div");
  const errorHost = el("div", { "aria-live": "polite" });
  const contentHost = el("div", { className: "flow-content" });

  function cancelPending() {
    if (activeAbort) {
      activeAbort.abort();
      activeAbort = null;
    }
    if (debouncedStudentSearch) {
      debouncedStudentSearch.cancel();
    }
  }

  function showRateLimitOrError(message) {
    errorHost.innerHTML = "";
    if (!message) return;
    errorHost.appendChild(
      el("div", { className: "rate-limit-banner", role: "alert" }, [
        icon("alertCircle", 18),
        el("span", { text: message }),
      ])
    );
  }

  function renderStepBar() {
    stepBarHost.innerHTML = "";
    const steps = [
      { num: 1, label: "School" },
      { num: 2, label: "Class & Section" },
      { num: 3, label: "Student" },
    ];
    const progressPct = state.step === 1 ? "0%" : state.step === 2 ? "50%" : "100%";

    const progressLine = el("div", { className: "step-bar-progress", "aria-hidden": "true" });
    progressLine.style.width = `calc((100% - 56px) * ${state.step === 1 ? 0 : state.step === 2 ? 0.5 : 1})`;

    const bar = el(
      "ol",
      { className: "step-bar", "aria-label": "Credential lookup progress" },
      [
        progressLine,
        ...steps.map((s) => {
          const isComplete = state.step > s.num;
          const isActive = state.step === s.num;
          return el(
            "li",
            {
              className: `step-node ${isActive ? "is-active" : ""} ${isComplete ? "is-complete" : ""}`.trim(),
              "aria-current": isActive ? "step" : undefined,
            },
            [
              el("span", { className: "step-bubble" }, [
                isComplete ? icon("check", 16) : String(s.num),
              ]),
              el("span", { className: "step-label", text: s.label }),
            ]
          );
        }),
      ]
    );
    bar.dataset.progress = progressPct;
    stepBarHost.appendChild(bar);
  }

  function resetAll() {
    cancelPending();
    if (schoolSelectHandle) {
      schoolSelectHandle.destroy();
      schoolSelectHandle = null;
    }
    state.step = 1;
    state.school = null;
    state.cls = null;
    state.searchMode = "name";
    state.studentQuery = "";
    showRateLimitOrError("");
    renderCurrentStep();
  }

  function renderStep1School() {
    if (schoolSelectHandle) {
      schoolSelectHandle.destroy();
      schoolSelectHandle = null;
    }

    const validationMsg = el("p", { className: "field-error", hidden: true });

    schoolSelectHandle = createSearchableSelect({
      id: "cred-school-search",
      label: "Search your school",
      placeholder: "Type school name, code, or zone (e.g. Oakridge, SCH-1001)...",
      hint: "Start typing or click the box to browse all participating schools.",
      emptyMessage: "No schools matched your search. Check the spelling and try again.",
      fetchOptions: (q, opts) => getSchools(q, opts),
      getOptionId: (s) => s.id,
      getOptionLabel: (s) => s.name,
      getOptionMeta: (s) => [s.code, s.district].filter(Boolean).join(" • "),
      onSelect: (school) => {
        validationMsg.hidden = true;
        state.school = school;
        state.cls = null;
        state.step = 2;
        renderCurrentStep();
      },
      onClear: () => {
        state.school = null;
      },
    });

    const nextBtn = el(
      "button",
      {
        type: "button",
        className: "btn btn-primary btn-pill",
        onClick: () => {
          if (!state.school) {
            validationMsg.textContent = "Please choose a school from the dropdown list to continue.";
            validationMsg.hidden = false;
            schoolSelectHandle.input.focus();
            return;
          }
          state.step = 2;
          renderCurrentStep();
        },
      },
      ["Continue", icon("arrowRight", 16)]
    );

    const panel = el("div", { className: "flow-step-panel" }, [
      el("div", { className: "flow-step-header" }, [
        el("h3", { className: "flow-step-title", text: "Step 1: Select Your School" }),
        el("p", {
          className: "flow-step-help",
          text: "Search by school name or school code to load available classes.",
        }),
      ]),
      schoolSelectHandle.element,
      validationMsg,
      el("div", { className: "flow-controls" }, [
        el("span", { className: "field-hint", text: "Step 1 of 3" }),
        nextBtn,
      ]),
    ]);

    contentHost.appendChild(panel);
  }

  async function renderStep2Class() {
    cancelPending();
    activeAbort = new AbortController();

    const listHost = el("div", { "aria-live": "polite" }, [
      createSkeletonGrid(3, "Loading classes for selected school"),
    ]);

    const controls = el("div", { className: "flow-controls" }, [
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary btn-pill",
          onClick: () => {
            state.step = 1;
            state.cls = null;
            renderCurrentStep();
          },
        },
        [icon("chevronLeft", 16), t("back", "Back")]
      ),
      el(
        "button",
        {
          type: "button",
          className: "btn btn-ghost btn-pill",
          onClick: () => resetAll(),
        },
        [icon("refresh", 15), t("startOver", "Start over")]
      ),
    ]);

    const panel = el("div", { className: "flow-step-panel" }, [
      el("div", { className: "selected-breadcrumb" }, [
        el("span", { text: "School:" }),
        el("strong", { text: state.school.name }),
      ]),
      el("div", { className: "flow-step-header" }, [
        el("h3", { className: "flow-step-title", text: "Step 2: Choose Your Class & Section" }),
        el("p", {
          className: "flow-step-help",
          text: "Tap your class and section below to search for your student record.",
        }),
      ]),
      listHost,
      controls,
    ]);

    contentHost.appendChild(panel);

    try {
      const classes = await getClasses(state.school.id, { signal: activeAbort.signal });
      listHost.innerHTML = "";

      if (!classes.length) {
        listHost.appendChild(
          el("div", { className: "empty-state" }, [
            el("p", { className: "empty-state-title", text: "No classes found for this school" }),
            el("p", {
              className: "empty-state-desc",
              text: "Try going back and picking another school, or contact your school coordinator.",
            }),
          ])
        );
        return;
      }

      listHost.appendChild(
        el(
          "div",
          { className: "class-grid", role: "group", "aria-label": "Available classes" },
          classes.map((cls) =>
            el(
              "button",
              {
                type: "button",
                className: `class-btn ${state.cls?.id === cls.id ? "is-selected" : ""}`.trim(),
                onClick: () => {
                  state.cls = cls;
                  state.studentQuery = "";
                  state.step = 3;
                  renderCurrentStep();
                },
              },
              [
                el("span", { text: cls.label || `${cls.grade} - ${cls.section}` }),
                cls.studentCount
                  ? el("small", { text: `${cls.studentCount} students` })
                  : null,
              ]
            )
          )
        )
      );
    } catch (err) {
      if (err?.name === "AbortError") return;
      listHost.innerHTML = "";
      listHost.appendChild(
        el("div", { className: "rate-limit-banner", role: "alert" }, [
          icon("alertCircle", 18),
          el("span", { text: err?.message || "Failed to load classes." }),
        ])
      );
    }
  }

  function renderStep3Student() {
    cancelPending();

    const resultsHost = el("div", { "aria-live": "polite" });
    const validationMsg = el("p", { className: "field-error", hidden: true });

    const nameTab = el("button", {
      type: "button",
      role: "tab",
      className: `search-tab-btn ${state.searchMode === "name" ? "is-active" : ""}`.trim(),
      "aria-selected": String(state.searchMode === "name"),
      text: "Search by Name",
    });
    const rollTab = el("button", {
      type: "button",
      role: "tab",
      className: `search-tab-btn ${state.searchMode === "roll" ? "is-active" : ""}`.trim(),
      "aria-selected": String(state.searchMode === "roll"),
      text: "Search by Roll Number",
    });

    const searchInput = el("input", {
      id: "cred-student-search",
      type: "text",
      className: "ss-input",
      autocomplete: "off",
      spellcheck: "false",
      value: state.studentQuery,
      placeholder:
        state.searchMode === "roll"
          ? "Enter your roll number (e.g. 101)..."
          : "Start typing your name (e.g. Aarav, Meera)...",
    });

    const clearSearchBtn = el(
      "button",
      {
        type: "button",
        className: "ss-clear",
        "aria-label": "Clear student search",
        hidden: !state.studentQuery,
        onClick: () => {
          searchInput.value = "";
          state.studentQuery = "";
          clearSearchBtn.hidden = true;
          validationMsg.hidden = true;
          loadStudents("");
          searchInput.focus();
        },
      },
      [icon("close", 16)]
    );

    const searchBtn = el(
      "button",
      {
        type: "submit",
        className: "btn btn-primary btn-pill",
      },
      [icon("search", 16), "Find"]
    );

    async function handleRevealCredentials(student, triggerBtn) {
      showRateLimitOrError("");
      const originalText = triggerBtn.querySelector(".student-item-cta");
      triggerBtn.disabled = true;
      if (originalText) originalText.textContent = "Loading...";

      try {
        const credentials = await getCredentials(student.id);
        openCredentialsModal({
          student,
          school: state.school,
          cls: state.cls,
          credentials,
          adobeExpressUrl: expressUrl,
        });
      } catch (err) {
        const msg = err?.message || "Unable to fetch credentials right now.";
        showRateLimitOrError(msg);
        showToast(err instanceof RateLimitError ? "Lookup limit reached." : msg, { type: "error" });
      } finally {
        triggerBtn.disabled = false;
        if (originalText) {
          originalText.innerHTML = "";
          originalText.appendChild(document.createTextNode("View Login"));
          originalText.appendChild(icon("arrowRight", 15));
        }
      }
    }

    async function loadStudents(query) {
      if (activeAbort) activeAbort.abort();
      activeAbort = new AbortController();
      resultsHost.innerHTML = "";
      resultsHost.appendChild(createSkeletonRows(3, "Loading matching students"));

      try {
        const list = await getStudents(state.school.id, state.cls.id, query, {
          signal: activeAbort.signal,
        });

        resultsHost.innerHTML = "";
        if (!list.length) {
          resultsHost.appendChild(
            el("div", { className: "empty-state" }, [
              el("p", { className: "empty-state-title", text: "No matching students found" }),
              el("p", {
                className: "empty-state-desc",
                text:
                  state.searchMode === "roll"
                    ? "Double-check your roll number or switch to Search by Name."
                    : "Try entering fewer letters of your first or last name, or check your class selection.",
              }),
            ])
          );
          return;
        }

        const listNode = el(
          "div",
          { className: "student-results-list" },
          list.map((stu) => {
            const btn = el(
              "button",
              {
                type: "button",
                className: "student-item",
                onClick: () => handleRevealCredentials(stu, btn),
              },
              [
                el("span", { className: "student-item-info" }, [
                  el("span", { className: "student-item-name", text: stu.name }),
                  el("span", {
                    className: "student-item-meta",
                    text: `Roll No. ${stu.rollNumber} • ${stu.grade} (${stu.section})`,
                  }),
                ]),
                el("span", { className: "student-item-cta" }, ["View Login", icon("arrowRight", 15)]),
              ]
            );
            return btn;
          })
        );
        resultsHost.appendChild(listNode);
      } catch (err) {
        if (err?.name === "AbortError") return;
        resultsHost.innerHTML = "";
        resultsHost.appendChild(
          el("div", { className: "rate-limit-banner", role: "alert" }, [
            icon("alertCircle", 18),
            el("span", { text: err?.message || "Unable to search students." }),
          ])
        );
      }
    }

    debouncedStudentSearch = debounce((q) => loadStudents(q), 220);

    function switchMode(mode) {
      state.searchMode = mode;
      state.studentQuery = "";
      searchInput.value = "";
      clearSearchBtn.hidden = true;
      validationMsg.hidden = true;
      nameTab.classList.toggle("is-active", mode === "name");
      nameTab.setAttribute("aria-selected", String(mode === "name"));
      rollTab.classList.toggle("is-active", mode === "roll");
      rollTab.setAttribute("aria-selected", String(mode === "roll"));
      searchInput.placeholder =
        mode === "roll"
          ? "Enter your roll number (e.g. 101)..."
          : "Start typing your name (e.g. Aarav, Meera)...";
      searchInput.inputMode = mode === "roll" ? "numeric" : "text";
      loadStudents("");
      searchInput.focus();
    }

    nameTab.addEventListener("click", () => switchMode("name"));
    rollTab.addEventListener("click", () => switchMode("roll"));

    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim();
      state.studentQuery = q;
      clearSearchBtn.hidden = q.length === 0;
      validationMsg.hidden = true;
      debouncedStudentSearch(q);
    });

    const form = el(
      "form",
      {
        onSubmit: (e) => {
          e.preventDefault();
          const q = searchInput.value.trim();
          if (state.searchMode === "roll" && q && !/^[a-z0-9-]+$/i.test(q)) {
            validationMsg.textContent = "Roll number should contain only letters or numbers.";
            validationMsg.hidden = false;
            return;
          }
          validationMsg.hidden = true;
          debouncedStudentSearch.cancel();
          loadStudents(q);
        },
      },
      [
        el("label", {
          className: "field-label",
          for: "cred-student-search",
          text: state.searchMode === "roll" ? "Roll Number" : "Student Name",
        }),
        el("div", { className: "student-search-row" }, [
          el("div", { className: "ss-control" }, [
            el("span", { className: "ss-icon", "aria-hidden": "true" }, [icon("search", 18)]),
            searchInput,
            clearSearchBtn,
          ]),
          searchBtn,
        ]),
        validationMsg,
      ]
    );

    const controls = el("div", { className: "flow-controls" }, [
      el(
        "button",
        {
          type: "button",
          className: "btn btn-secondary btn-pill",
          onClick: () => {
            state.step = 2;
            renderCurrentStep();
          },
        },
        [icon("chevronLeft", 16), t("back", "Back")]
      ),
      el(
        "button",
        {
          type: "button",
          className: "btn btn-ghost btn-pill",
          onClick: () => resetAll(),
        },
        [icon("refresh", 15), t("startOver", "Start over")]
      ),
    ]);

    const panel = el("div", { className: "flow-step-panel" }, [
      el("div", { className: "selected-breadcrumb" }, [
        el("span", { text: "School:" }),
        el("strong", { text: state.school.name }),
        el("span", { text: "•" }),
        el("span", { text: "Class:" }),
        el("strong", { text: state.cls.label || `${state.cls.grade} - ${state.cls.section}` }),
      ]),
      el("div", { className: "flow-step-header" }, [
        el("h3", { className: "flow-step-title", text: "Step 3: Find Your Name or Roll Number" }),
        el("p", {
          className: "flow-step-help",
          text: "Select your row below to open your Student ID and masked password.",
        }),
      ]),
      el("div", { className: "search-tabs", role: "tablist", "aria-label": "Search mode" }, [
        nameTab,
        rollTab,
      ]),
      form,
      resultsHost,
      controls,
    ]);

    contentHost.appendChild(panel);
    loadStudents("");
  }

  function renderCurrentStep() {
    renderStepBar();
    contentHost.innerHTML = "";
    if (state.step === 1) renderStep1School();
    else if (state.step === 2) renderStep2Class();
    else renderStep3Student();
  }

  renderCurrentStep();

  const section = el("section", { className: "credentials-flow", id: "find-credentials" }, [
    el("div", { className: "section-heading-center" }, [
      el("span", { className: "hero-badge" }, [icon("key", 15), "Student Credentials"]),
      el("h2", {
        className: "section-title",
        text: credCfg.heading || "Find Your Student Login Credentials",
      }),
      credCfg.description
        ? el("p", { className: "section-desc", text: credCfg.description })
        : null,
    ]),
    el("div", { className: "credentials-card" }, [
      stepBarHost,
      errorHost,
      contentHost,
      credCfg.privacyNote
        ? el("div", { className: "privacy-note" }, [
            el("span", { className: "privacy-note-icon", "aria-hidden": "true" }, [icon("lock", 16)]),
            el("span", { text: credCfg.privacyNote }),
          ])
        : null,
    ]),
  ]);

  return {
    node: section,
    cleanup() {
      cancelPending();
      if (schoolSelectHandle) schoolSelectHandle.destroy();
    },
  };
}

export function renderStudentLogin(config) {
  const copy = config.student?.login || {};
  const expressUrl = sanitizeUrl(config.brand?.adobeExpressUrl, "https://new.express.adobe.com/");

  const header = el("header", { className: "page-header" }, [
    el("span", { className: "hero-badge", text: copy.badge || "Step-by-Step Guide" }),
    el("h1", { className: "page-title", text: copy.heading || "How to Login" }),
    copy.lead ? el("p", { className: "page-lead", text: copy.lead }) : null,
  ]);

  const videoCard = el("section", { className: "feature-split-card", id: "student-how-to-login" }, [
    el("div", {}, [
      renderVideoPlayer(config.videos?.studentLogin, {
        fallbackTitle: "Student Login Tutorial Coming Soon",
        fallbackSubtitle: "Follow the steps below to sign in to Adobe Express with your school Student ID.",
      }),
    ]),
    el("div", { className: "feature-split-copy" }, [
      el("h2", {
        className: "feature-split-lead",
        text: copy.videoHeading || "Sign in to Adobe Express using your Student ID.",
      }),
      el("p", {
        className: "feature-split-body",
        text: copy.videoDescription || "",
      }),
      el("div", { className: "feature-split-actions" }, [
        el(
          "a",
          {
            className: "btn btn-primary btn-pill",
            href: expressUrl,
            target: "_blank",
            rel: "noopener noreferrer",
          },
          [copy.loginCtaLabel || "Go to Adobe Express Login", icon("externalLink", 16)]
        ),
      ]),
    ]),
  ]);

  const credFlow = config.credentials?.enabled !== false ? buildCredentialsFlow(config) : null;
  const stepsCard = renderLoginStepsCard(
    config.loginSteps?.student || [],
    copy.stepsHeading,
    copy.stepsSubtitle
  );

  return {
    node: el("div", {}, [header, videoCard, credFlow?.node || null, stepsCard]),
    cleanup() {
      credFlow?.cleanup();
    },
  };
}
