/**
 * Student Activities View (#/student/activities)
 * - When `config.activitiesStudio?.enabled` is true: renders the full sequential
 *   Student Activities Studio (Student Details card + 3 Activity cards with verbatim
 *   prompts, Copy buttons, demo showcase/zoom modal, video tutorial modal, inline Submit
 *   link bars, instant Certificate Preview & PNG Download modal, and AIM spotlight capsule).
 * - Otherwise: renders the generic ContentCard portal grid from `config.portals.studentActivities`.
 */
import { el, sanitizeUrl } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { copyToClipboard } from "../utils/clipboard.js";
import { renderContentCard } from "../components/ContentCard.js";
import { renderVideoPlayer } from "../components/VideoPlayer.js";
import { openModal } from "../components/Modal.js";
import { showToast } from "../components/Toast.js";
import { generateCertificate } from "../utils/certificateGenerator.js";
import {
  recordActivitySubmission,
  recordCertificateDownload,
} from "../services/submissionService.js";

const ALLOWED_ADOBE_HOSTS = new Set([
  "new.express.adobe.com",
  "express.adobe.com",
  "go.adobe.com",
]);

function isValidAdobeExpressUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    const protocolOk = parsed.protocol === "https:" || parsed.protocol === "http:";
    const host = parsed.hostname.toLowerCase();
    return protocolOk && ALLOWED_ADOBE_HOSTS.has(host);
  } catch {
    return false;
  }
}

function openImageZoomModal(src, title) {
  const wrap = el("div", { className: "demo-zoom-wrap" }, [
    el("img", { src, alt: title, className: "demo-zoom-img" }),
  ]);
  openModal({
    badge: "Demo Preview",
    title,
    body: wrap,
    size: "lg",
  });
}

function buildDemoColumn(activity) {
  const demo = activity.demo || {};
  const children = [];

  if (demo.badge) {
    children.push(
      el("span", { className: "activity-demo-badge" }, [icon("sparkles", 14), demo.badge])
    );
  }

  if (demo.type === "collage" && Array.isArray(demo.images) && demo.images.length) {
    children.push(
      el(
        "div",
        { className: "activity-collage-grid" },
        demo.images.map((imgSrc, idx) =>
          el(
            "button",
            {
              type: "button",
              className: "collage-tile",
              "aria-label": `Enlarge ${activity.title} demo ${idx + 1}`,
              onClick: () => openImageZoomModal(imgSrc, `${activity.title} — Demo ${idx + 1}`),
            },
            [
              el("img", {
                src: imgSrc,
                alt: `${activity.title} demo creation ${idx + 1}`,
                loading: "lazy",
              }),
              el("span", { className: "collage-zoom-icon", "aria-hidden": "true" }, [
                icon("zoomIn", 14),
              ]),
            ]
          )
        )
      )
    );
  } else if (demo.type === "video" && demo.videoUrl) {
    const videoSrc =
      demo.poster || demo.videoUrl.includes("#")
        ? demo.videoUrl
        : `${demo.videoUrl}#t=0.001`;
    children.push(
      el("div", { className: "activity-demo-video-wrap" }, [
        el("video", {
          src: videoSrc,
          poster: demo.poster || undefined,
          controls: true,
          playsinline: true,
          preload: "metadata",
          className: "activity-demo-video",
        }),
      ])
    );
  } else if (demo.image) {
    children.push(
      el(
        "button",
        {
          type: "button",
          className: "activity-demo-img-btn",
          "aria-label": `Enlarge ${activity.title} demo creation`,
          onClick: () => openImageZoomModal(demo.image, `${activity.title} — Demo Creation`),
        },
        [
          el("img", {
            src: demo.image,
            alt: demo.imageAlt || `${activity.title} demo creation`,
            className: "activity-demo-img",
            loading: "lazy",
          }),
          el("span", { className: "demo-zoom-pill", "aria-hidden": "true" }, [
            icon("zoomIn", 13),
            "Click to enlarge",
          ]),
        ]
      )
    );
  }

  if (demo.captionText) {
    children.push(
      el("div", { className: "activity-demo-caption" }, [
        demo.captionLabel ? el("strong", { text: `${demo.captionLabel} ` }) : null,
        demo.captionText,
      ])
    );
  }

  return el("aside", { className: "activity-demo-col", "aria-label": `${activity.title} demo` }, children);
}

function renderActivitiesStudio(config) {
  const studio = config.activitiesStudio;
  const brand = config.brand || {};
  const activities = Array.isArray(studio.activities) ? studio.activities : [];
  const gradeOptions = Array.isArray(studio.classOptions)
    ? studio.classOptions
    : [
        "Class 1",
        "Class 2",
        "Class 3",
        "Class 4",
        "Class 5",
        "Class 6",
        "Class 7",
        "Class 8",
        "Class 9",
        "Class 10",
        "Class 11",
        "Class 12",
        "Teacher / Educator",
      ];

  // State for the 3 activity link inputs & submission statuses
  const activityControls = [];

  // 1. Page Header
  const header = el("header", { className: "page-header studio-page-header" }, [
    el("span", { className: "hero-badge" }, [
      icon("graduationCap", 15),
      studio.badge || "Student Activities",
    ]),
    el("h1", { className: "page-title", text: studio.heading || "Earn Your Certificate" }),
    studio.lead ? el("p", { className: "page-lead", text: studio.lead }) : null,
    studio.validityText
      ? el("span", { className: "studio-validity-pill" }, [
          el("span", { className: "live-dot", "aria-hidden": "true" }),
          studio.validityText,
        ])
      : null,
  ]);

  // 2. Student Details Card (PDF Form Questions 1-4 + 8)
  const nameInput = el("input", {
    id: "studio-student-name",
    type: "text",
    className: "sub-input",
    placeholder: "Enter your full name (for certificate)",
    required: true,
    autocomplete: "name",
  });

  const schoolInput = el("input", {
    id: "studio-school-name",
    type: "text",
    className: "sub-input",
    placeholder: studio.schoolPlaceholder || "e.g. Chinmaya Vidyalaya",
    required: true,
    autocomplete: "organization",
  });

  const classSelect = el(
    "select",
    {
      id: "studio-class",
      className: "sub-input sub-select",
      required: true,
    },
    [
      el("option", { value: "", text: "Select Class..." }),
      ...gradeOptions.map((g) => el("option", { value: g, text: g })),
    ]
  );

  const sectionInput = el("input", {
    id: "studio-section",
    type: "text",
    className: "sub-input",
    placeholder: "e.g. A, B, C (optional)",
  });

  const consentCheckbox = el("input", {
    id: "studio-consent",
    type: "checkbox",
    required: true,
  });

  const detailsError = el("div", { className: "activity-link-warning", hidden: true, role: "alert" });

  [nameInput, schoolInput, classSelect].forEach((field) => {
    field.addEventListener("input", () => {
      field.classList.remove("is-invalid");
      detailsError.hidden = true;
    });
    field.addEventListener("change", () => {
      field.classList.remove("is-invalid");
      detailsError.hidden = true;
    });
  });
  consentCheckbox.addEventListener("change", () => {
    detailsError.hidden = true;
  });

  const studentDetailsCard = el(
    "section",
    { className: "activity-stacked-card student-details-top-card", "aria-labelledby": "student-details-heading" },
    [
      el("div", { className: "sub-step-head" }, [
        el("span", { className: "cred-step-badge", "aria-hidden": "true", text: "★" }),
        el("div", {}, [
          el("h2", {
            id: "student-details-heading",
            className: "sub-step-title",
            text: studio.detailsHeading || `${brand.appName || "Education Portal"} — Student Details`,
          }),
          el("p", {
            className: "sub-step-sub",
            text:
              studio.detailsSubheading ||
              "Enter your details carefully — your name and school will be printed on your completion certificate.",
          }),
        ]),
      ]),
      el("div", { className: "sub-grid-4" }, [
        el("div", { className: "sub-field" }, [
          el("label", { className: "sub-label", for: "studio-student-name", text: "Name of the Student *" }),
          el("div", { className: "sub-input-icon-wrap" }, [
            el("span", { className: "sub-field-icon", "aria-hidden": "true" }, [icon("users", 16)]),
            nameInput,
          ]),
        ]),
        el("div", { className: "sub-field" }, [
          el("label", { className: "sub-label", for: "studio-school-name", text: "Name of the School *" }),
          el("div", { className: "sub-input-icon-wrap" }, [
            el("span", { className: "sub-field-icon", "aria-hidden": "true" }, [icon("home", 16)]),
            schoolInput,
          ]),
        ]),
        el("div", { className: "sub-field" }, [
          el("label", { className: "sub-label", for: "studio-class", text: "Class *" }),
          classSelect,
        ]),
        el("div", { className: "sub-field" }, [
          el("label", { className: "sub-label", for: "studio-section", text: "Section" }),
          sectionInput,
        ]),
      ]),
      el("label", { className: "sub-consent-card", for: "studio-consent" }, [
        consentCheckbox,
        el("span", {
          text: studio.consentLabel || "I agree that my name will be used for my certificate. *",
        }),
      ]),
      detailsError,
    ]
  );

  // Validation & Certificate Unlock Handler
  function validateDetails({ focusOnError = true } = {}) {
    const studentName = nameInput.value.trim();
    const schoolName = schoolInput.value.trim();
    const grade = classSelect.value.trim();
    const section = sectionInput.value.trim();

    if (!studentName) {
      nameInput.classList.add("is-invalid");
      detailsError.textContent = "Please enter the Name of the Student (as it should appear on your certificate).";
      detailsError.hidden = false;
      if (focusOnError) {
        studentDetailsCard.scrollIntoView({ behavior: "smooth", block: "center" });
        nameInput.focus();
      }
      return null;
    }
    if (!schoolName) {
      schoolInput.classList.add("is-invalid");
      detailsError.textContent = "Please enter the Name of the School.";
      detailsError.hidden = false;
      if (focusOnError) {
        studentDetailsCard.scrollIntoView({ behavior: "smooth", block: "center" });
        schoolInput.focus();
      }
      return null;
    }
    if (!grade) {
      classSelect.classList.add("is-invalid");
      detailsError.textContent = "Please select your Class.";
      detailsError.hidden = false;
      if (focusOnError) {
        studentDetailsCard.scrollIntoView({ behavior: "smooth", block: "center" });
        classSelect.focus();
      }
      return null;
    }
    if (!consentCheckbox.checked) {
      detailsError.textContent = "Please check the consent box to agree that your name will be used for your certificate.";
      detailsError.hidden = false;
      if (focusOnError) {
        studentDetailsCard.scrollIntoView({ behavior: "smooth", block: "center" });
        consentCheckbox.focus();
      }
      return null;
    }

    detailsError.hidden = true;
    return { studentName, schoolName, grade, section };
  }

  async function tryGenerateCertificate() {
    // 1. Validate Student Details + Consent
    const details = validateDetails({ focusOnError: true });
    if (!details) {
      showToast("Please complete your Student Details first.", { type: "error" });
      return;
    }

    // 2. Validate & verify all 3 Activity links (strictly Adobe Express domains only)
    const links = {};
    for (const ctrl of activityControls) {
      const ok = ctrl.validateAndMark({ quiet: true });
      if (!ok) {
        ctrl.card.scrollIntoView({ behavior: "smooth", block: "center" });
        ctrl.input.focus();
        showToast(
          `Activity ${ctrl.number}: Please paste a valid Adobe Express link (new.express.adobe.com, express.adobe.com, or go.adobe.com).`,
          { type: "error" }
        );
        return;
      }
      links[`activity${ctrl.number}Link`] = ctrl.input.value.trim();
    }

    // 3. Generate Certificate Preview
    const cert = generateCertificate({
      studentName: details.studentName,
      schoolName: details.schoolName,
      grade: details.grade,
      section: details.section,
      brandName: brand.appName,
      regionName: brand.regionName,
      certificateTitle: studio.certificateTitle || "Certificate of Participation",
      certificateSubtitle: studio.certificateSubtitle,
      certPrefix: studio.certPrefix || "CV-AE",
    });

    // 4. Record submission to Google Sheet endpoint (non-blocking; awaited before marking downloaded)
    if (typeof window.gtag === "function") {
      window.gtag("event", "activity_submit", {
        event_category: "student_activities",
        grade: details.grade,
        portal_section: "student",
      });
    }
    const submitPromise = recordActivitySubmission(studio.submissionEndpoint, {
      certId: cert.certId,
      studentName: details.studentName,
      schoolName: details.schoolName,
      grade: details.grade,
      section: details.section,
      ...links,
      agreedForCertificate: consentCheckbox.checked ? "Yes" : "No",
      certificateDownloaded: "No",
    });

    // 5. Open Certificate Preview & Download Modal (matching official Certificate template)
    let downloadMarked = false;
    const downloadBtn = el(
      "a",
      {
        className: "btn btn-primary btn-pill cert-download-btn",
        href: cert.dataUrl,
        download: cert.fileName,
        onClick: async () => {
          showToast("Certificate downloaded! Great job!");
          if (downloadMarked) return;
          downloadMarked = true;
          if (typeof window.gtag === "function") {
            window.gtag("event", "certificate_download", {
              event_category: "student_activities",
              grade: details.grade,
              portal_section: "student",
            });
          }
          try {
            await submitPromise;
          } catch {
            // Continue attempting download tracking even if submit promise failed
          }
          await recordCertificateDownload(studio.submissionEndpoint, {
            certId: cert.certId,
            studentName: details.studentName,
            schoolName: details.schoolName,
          });
        },
      },
      [
        el("span", {
          "aria-hidden": "true",
          html: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
        }),
        "Download Certificate (PNG)",
      ]
    );

    const modalBody = el("div", { className: "cert-modal-wrap" }, [
      el("p", {
        className: "cert-modal-sub",
        text: `Well done, ${details.studentName}! All 3 Adobe Express activities have been submitted. Download and save your Certificate of Participation below.`,
      }),
      el("div", { className: "cert-modal-frame" }, [
        el("img", {
          src: cert.dataUrl,
          alt: `Certificate of Participation for ${details.studentName}`,
          className: "cert-modal-img",
        }),
      ]),
      el("div", { className: "cert-modal-actions" }, [downloadBtn]),
    ]);

    openModal({
      badge: "🏆 CERTIFICATE OF PARTICIPATION",
      title: "Congratulations! Your Certificate of Participation is Ready",
      body: modalBody,
      size: "lg",
      className: "modal-cert-ready",
    });
  }

  // 3. Build Sequential Activity Cards (Activity 1, 2, 3)
  const activityCards = activities.map((activity, index) => {
    const number = index + 1;
    const isLast = index === activities.length - 1;
    const inputId = `studio-activity-link-${number}`;

    const linkInput = el("input", {
      id: inputId,
      type: "url",
      className: "sub-input sub-link-input",
      placeholder: activity.linkPlaceholder || "https://new.express.adobe.com/...",
      required: true,
    });

    const warningEl = el("div", { className: "activity-link-warning", hidden: true, role: "alert" });

    const submitBtn = el(
      "button",
      {
        type: "button",
        className: "btn btn-primary activity-verify-btn",
      },
      [icon("checkCircle", 16), el("span", { text: "Submit" })]
    );

    const statusBadge = el("span", { className: "adobe-link-status", text: "" });

    function setSubmittedVisual(submitted) {
      submitBtn.classList.toggle("is-verified", submitted);
      submitBtn.innerHTML = "";
      submitBtn.appendChild(icon("checkCircle", 16));
      submitBtn.appendChild(el("span", { text: submitted ? "Submitted" : "Submit" }));
      linkInput.classList.toggle("is-valid", submitted);
      if (submitted) {
        linkInput.classList.remove("is-invalid");
        warningEl.hidden = true;
        statusBadge.className = "adobe-link-status is-valid";
        statusBadge.textContent = "✓ Adobe Express link verified";
      } else {
        statusBadge.className = "adobe-link-status";
        statusBadge.textContent = "";
      }
    }

    const ADOBE_LINK_ERROR =
      "Only official Adobe Express links are allowed — must start with https://new.express.adobe.com/, https://express.adobe.com/, or https://go.adobe.com/.";

    function showInvalidLinkState(message, badgeText) {
      setSubmittedVisual(false);
      linkInput.classList.add("is-invalid");
      linkInput.classList.remove("is-valid");
      warningEl.textContent = message;
      warningEl.hidden = false;
      statusBadge.className = "adobe-link-status is-invalid";
      statusBadge.textContent = badgeText;
    }

    function validateAndMark({ quiet = false } = {}) {
      const val = linkInput.value.trim();
      if (!val) {
        showInvalidLinkState(
          `Please paste your Activity ${number} Adobe Express link before submitting.`,
          "Required"
        );
        return false;
      }
      if (!isValidAdobeExpressUrl(val)) {
        showInvalidLinkState(ADOBE_LINK_ERROR, "Invalid Adobe link");
        if (!quiet) {
          showToast("Only Adobe Express links (new.express.adobe.com, express.adobe.com, go.adobe.com) are allowed.", {
            type: "error",
          });
        }
        return false;
      }

      setSubmittedVisual(true);
      if (!quiet) {
        showToast(`Activity ${number} Adobe Express link verified & submitted!`);
      }
      return true;
    }

    function validateOnLiveEdit() {
      const val = linkInput.value.trim();
      if (submitBtn.classList.contains("is-verified")) {
        setSubmittedVisual(false);
      }
      if (!val) {
        linkInput.classList.remove("is-invalid", "is-valid");
        warningEl.hidden = true;
        statusBadge.className = "adobe-link-status";
        statusBadge.textContent = "";
        return;
      }
      if (isValidAdobeExpressUrl(val)) {
        linkInput.classList.remove("is-invalid");
        linkInput.classList.add("is-valid");
        warningEl.hidden = true;
        statusBadge.className = "adobe-link-status is-valid";
        statusBadge.textContent = "✓ Valid Adobe Express link — click Submit";
      } else {
        showInvalidLinkState(ADOBE_LINK_ERROR, "Only Adobe Express links allowed");
      }
    }

    linkInput.addEventListener("input", validateOnLiveEdit);
    linkInput.addEventListener("paste", () => {
      setTimeout(validateOnLiveEdit, 0);
    });

    submitBtn.addEventListener("click", () => {
      validateAndMark({ quiet: false });
    });

    // Left column: Title, Skills, Instructions, Scrollable Ideas with Copy buttons, Action CTAs
    const ctaNodes = [
      el(
        "a",
        {
          className: "btn btn-primary btn-pill",
          href: sanitizeUrl(activity.ctaUrl, "https://express.adobe.com/"),
          target: "_blank",
          rel: "noopener noreferrer",
        },
        [activity.ctaLabel || "Open in Adobe Express", icon("externalLink", 16)]
      ),
    ];

    if (activity.tutorialVideoUrl) {
      ctaNodes.push(
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary btn-pill",
            onClick: () => {
              const videoEl = renderVideoPlayer(
                {
                  url: activity.tutorialVideoUrl,
                  title: `${activity.title} — Video Tutorial`,
                },
                { fallbackTitle: `${activity.title} — Video Tutorial` }
              );
              openModal({
                badge: "Video Tutorial",
                title: activity.title,
                body: videoEl,
                size: "lg",
                className: "modal-video",
              });
            },
          },
          [icon("play", 15), activity.tutorialButtonLabel || "Watch Video Tutorial"]
        )
      );
    }

    const leftCol = el("div", { className: "activity-left-col" }, [
      el("div", { className: "activity-box-title-row" }, [
        el("span", { className: "cred-step-badge", "aria-hidden": "true", text: String(number) }),
        el("h2", { className: "activity-panel-title", text: activity.title }),
      ]),
      Array.isArray(activity.skills) && activity.skills.length
        ? el("div", { className: "activity-skills-row" }, [
            el("span", { className: "activity-skills-label", text: "Skills in focus:" }),
            ...activity.skills.map((skill) =>
              el("span", { className: "featured-tag-chip", text: skill })
            ),
          ])
        : null,
      el("p", { className: "activity-instructions", text: activity.instructions || "" }),
      Array.isArray(activity.ideas) && activity.ideas.length
        ? el("div", {}, [
            el("h3", {
              className: "activity-ideas-heading",
              text: activity.ideasHeading || "Ideas (pick one or write your own):",
            }),
            el(
              "ol",
              { className: "activity-ideas-list" },
              activity.ideas.map((idea, ideaIdx) =>
                el("li", { className: "activity-idea-item" }, [
                  el("span", {
                    className: "activity-idea-num",
                    "aria-hidden": "true",
                    text: String(ideaIdx + 1),
                  }),
                  el("div", { className: "activity-idea-body" }, [
                    el("strong", { text: `${idea.title}: ` }),
                    idea.text,
                  ]),
                  el(
                    "button",
                    {
                      type: "button",
                      className: "idea-copy-btn",
                      "aria-label": `Copy idea: ${idea.title}`,
                      onClick: async () => {
                        const ok = await copyToClipboard(idea.text);
                        showToast(ok ? "Idea copied to clipboard!" : "Unable to copy.", {
                          type: ok ? "success" : "error",
                        });
                      },
                    },
                    [icon("copy", 13), "Copy"]
                  ),
                ])
              )
            ),
          ])
        : null,
      el("div", { className: "activity-cta-row" }, ctaNodes),
    ]);

    const rightCol = buildDemoColumn(activity);

    // Inline link submit bar at bottom of card
    const inlineSubmit = el("div", { className: "activity-inline-submit" }, [
      el("div", { className: "sub-label-row" }, [
        el("label", { className: "sub-label", for: inputId }, [
          icon("sparkles", 14),
          activity.linkLabel || `Paste Your Activity ${number} Adobe Express Link *`,
        ]),
        statusBadge,
      ]),
      el("div", { className: "activity-link-row" }, [linkInput, submitBtn]),
      warningEl,
    ]);

    // Bottom right "Get Certificate" CTA on the 3rd activity card (matching screenshot 2)
    const getCertRow = isLast
      ? el("div", { className: "activity-cert-cta-row" }, [
          el(
            "button",
            {
              type: "button",
              className: "btn btn-primary btn-pill get-cert-btn",
              onClick: () => tryGenerateCertificate(),
            },
            [icon("ribbon", 18), studio.getCertificateLabel || "Get Certificate"]
          ),
        ])
      : null;

    const cardEl = el(
      "section",
      { className: "activity-stacked-card", "aria-label": activity.title },
      [
        el("div", { className: "activity-workspace-grid" }, [leftCol, rightCol]),
        inlineSubmit,
        getCertRow,
      ]
    );

    activityControls.push({ number, input: linkInput, card: cardEl, validateAndMark });
    return cardEl;
  });

  // 4. Optional AIM Spotlight Capsule Banner (matching Screenshot 2)
  const aim = studio.aimBanner;
  const aimBanner =
    aim && aim.enabled !== false && aim.link
      ? el("section", { className: "aim-capsule-banner is-spotlight", "aria-label": aim.heading || "Explore more activities" }, [
          el("div", { className: "aim-capsule-left" }, [
            el("span", { className: "aim-capsule-star", "aria-hidden": "true" }, [icon("sparkles", 24)]),
            el("div", { className: "aim-capsule-copy" }, [
              el("div", { className: "aim-capsule-title-row" }, [
                el("span", {
                  className: "aim-capsule-heading",
                  text: aim.heading || "To Explore more activities, Visit AIM",
                }),
                aim.tag ? el("span", { className: "aim-capsule-tag", text: aim.tag }) : null,
              ]),
              aim.subtitle ? el("p", { className: "aim-capsule-text", text: aim.subtitle }) : null,
            ]),
          ]),
          el(
            "a",
            {
              className: "aim-capsule-btn",
              href: sanitizeUrl(aim.link, "https://aeskills.github.io/AIM/"),
              target: "_blank",
              rel: "noopener noreferrer",
            },
            [aim.buttonLabel || "Click Here", icon("externalLink", 16)]
          ),
        ])
      : null;

  const formWrap = el(
    "form",
    {
      className: "activities-sequential-flow",
      novalidate: true,
      onSubmit: (e) => {
        e.preventDefault();
        tryGenerateCertificate();
      },
    },
    [studentDetailsCard, ...activityCards]
  );

  return {
    node: el("div", { id: "student-activities" }, [header, formWrap, aimBanner]),
  };
}

export function renderStudentActivities(config) {
  if (config.activitiesStudio?.enabled) {
    return renderActivitiesStudio(config);
  }

  const copy = config.student?.activities || {};
  const cards = Array.isArray(config.portals?.studentActivities)
    ? config.portals.studentActivities
    : [];

  const header = el("header", { className: "page-header" }, [
    el("span", { className: "hero-badge" }, [icon("sparkles", 15), copy.badge || "Creative Projects"]),
    el("h1", { className: "page-title", text: copy.heading || "Student Activities" }),
    copy.lead ? el("p", { className: "page-lead", text: copy.lead }) : null,
  ]);

  let content;
  if (!cards.length) {
    content = el("section", { className: "section-card" }, [
      el("div", { className: "empty-state" }, [
        el("p", { className: "empty-state-title", text: "Activities coming soon" }),
        el("p", {
          className: "empty-state-desc",
          text: copy.emptyMessage || "Add activity portal cards in your tenant config to display them here.",
        }),
      ]),
    ]);
  } else {
    const gridClass =
      cards.length === 1
        ? "cards-grid-1"
        : cards.length === 2
        ? "cards-grid-2"
        : "cards-grid-3";

    content = el(
      "section",
      { className: `section-block ${gridClass}`, "aria-label": "Student activity portals" },
      cards.map((card) => renderContentCard(card))
    );
  }

  return {
    node: el("div", {}, [header, content]),
  };
}
