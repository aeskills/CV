/**
 * Student Home View (#/student)
 * - Standard mode: Radiant hero banner + dynamic 3-step quick-action cards
 * - Stream mode (`student.home.streamMode === true`):
 *     Hero Banner -> How to Login (video + Adobe Express CTA) ->
 *     Student Activities Studio -> Download the App card (continuous single-page flow)
 */
import { el, sanitizeUrl } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { getEnabledNavItems, getEnabledSections } from "../config-loader.js";
import { renderVideoPlayer } from "../components/VideoPlayer.js";
import { renderStudentActivities } from "./studentActivities.js";
import { renderAppDownload } from "../components/AppDownload.js";

const CARD_ACCENTS = {
  login: "accent-red",
  activities: "accent-indigo",
  app: "accent-teal",
};

function buildMobileRoleBar(config, activeSection) {
  const sections = getEnabledSections(config);
  if (sections.length <= 1) return null;
  return el("div", { className: "mobile-role-bar" }, [
    el(
      "nav",
      {
        className: "section-switch mobile-role-switch",
        "aria-label": "Choose Student or Educator",
      },
      sections.map((sec) =>
        el(
          "a",
          {
            href: `#${sec.homePath}`,
            "aria-current": activeSection === sec.key ? "true" : undefined,
          },
          [icon(sec.icon, 16), sec.label]
        )
      )
    ),
  ]);
}

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export function renderStudentHome(config) {
  const brand = config.brand || {};
  const copy = config.student?.home || {};
  const loginCopy = config.student?.login || {};
  const navItems = getEnabledNavItems(config, "student");
  const navMap = Object.fromEntries(navItems.map((i) => [i.key, i]));
  const isStreamMode = Boolean(copy.streamMode);

  // Hero primary & optional secondary buttons
  const heroActionNodes = [];
  if (navMap.activities || isStreamMode) {
    heroActionNodes.push(
      el(
        "a",
        {
          className: "btn btn-primary btn-pill hero-action-btn",
          href: isStreamMode ? "#/student" : `#${navMap.activities.path}`,
          onClick: isStreamMode
            ? (e) => {
                e.preventDefault();
                scrollToSection("student-activities");
              }
            : undefined,
        },
        [icon("ribbon", 18), copy.primaryCtaLabel || navMap.activities?.label || "Student Activities"]
      )
    );
  }
  if (!isStreamMode && copy.showSecondaryCta !== false && navMap.login) {
    heroActionNodes.push(
      el(
        "a",
        {
          className: `btn ${heroActionNodes.length ? "btn-secondary" : "btn-primary"} btn-pill hero-action-btn`,
          href: `#${navMap.login.path}`,
        },
        [icon("login", 18), copy.secondaryCtaLabel || navMap.login.label]
      )
    );
  }
  if (!heroActionNodes.length && navMap.app) {
    heroActionNodes.push(
      el(
        "a",
        {
          className: "btn btn-primary btn-pill hero-action-btn",
          href: `#${navMap.app.path}`,
        },
        [icon("smartphone", 18), navMap.app.label]
      )
    );
  }

  const expressUrl = sanitizeUrl(brand.adobeExpressUrl, "https://new.express.adobe.com/");

  const leftCol = el("div", { className: "hero-banner-copy" }, [
    el("span", { className: "hero-badge" }, [
      icon("graduationCap", 16),
      copy.badge || "For Students",
    ]),
    el("h1", {
      className: "hero-banner-title",
      text: copy.heading || brand.appName || "Adobe Express for Education",
    }),
    el("p", {
      className: "hero-tagline",
      text: copy.tagline || brand.tagline || "",
    }),
    heroActionNodes.length ? el("div", { className: "hero-actions" }, heroActionNodes) : null,
    el("div", { className: "hero-bottom-link-row" }, [
      el(
        "a",
        {
          className: "hero-bottom-login-link",
          href: expressUrl,
          target: "_blank",
          rel: "noopener noreferrer",
        },
        [copy.bottomLinkLabel || "Login to Adobe Express", icon("arrowRight", 17)]
      ),
    ]),
  ]);

  const isBackdrop = brand.heroVisualStyle === "backdrop" && Boolean(brand.heroVisual);
  const isSeamless = brand.heroVisualStyle === "seamless";
  const isPortrait = brand.heroVisualStyle === "portrait";
  const rightCol = isBackdrop
    ? el("div", { className: "hero-backdrop-spacer" }, [
        el("img", {
          src: brand.heroVisualMobile || brand.heroVisual,
          alt: brand.heroVisualAlt || brand.appName || "Portal banner illustration",
          className: "hero-backdrop-mobile-img",
          loading: "eager",
        }),
      ])
    : isSeamless
    ? el("div", { className: "hero-visual-col hero-visual-col-seamless" }, [
        el("div", { className: "hero-seamless-glow", "aria-hidden": "true" }),
        brand.heroVisualAura
          ? el("img", {
              src: brand.heroVisualAura,
              alt: "",
              className: "hero-seamless-aura",
              "aria-hidden": "true",
              loading: "eager",
            })
          : null,
        el("figure", { className: "hero-seamless-figure" }, [
          el("div", { className: "hero-seamless-stage" }, [
            el("img", {
              src: brand.heroVisual,
              alt: brand.heroVisualAlt || brand.regionName || "Banner portrait",
              className: "hero-seamless-img",
              loading: "eager",
            }),
          ]),
          brand.heroVisualCaption || brand.heroVisualSubcaption
            ? el("figcaption", { className: "hero-seamless-caption" }, [
                brand.heroVisualCaption
                  ? el("span", { className: "hero-portrait-name", text: brand.heroVisualCaption })
                  : null,
                brand.heroVisualSubcaption
                  ? el("span", { className: "hero-portrait-sub", text: brand.heroVisualSubcaption })
                  : null,
              ])
            : null,
        ]),
      ])
    : isPortrait
    ? el("div", { className: "hero-visual-col" }, [
        el("div", { className: "hero-visual-glow", "aria-hidden": "true" }),
        el("figure", { className: "hero-portrait-card" }, [
          el("div", { className: "hero-portrait-wrap" }, [
            el("img", {
              src: brand.heroVisual,
              alt: brand.heroVisualAlt || brand.regionName || "Banner portrait",
              className: "hero-portrait-img",
              loading: "eager",
            }),
            el("div", { className: "hero-portrait-sheen", "aria-hidden": "true" }),
          ]),
          brand.heroVisualCaption || brand.heroVisualSubcaption
            ? el("figcaption", { className: "hero-portrait-caption" }, [
                brand.heroVisualCaption
                  ? el("span", { className: "hero-portrait-name", text: brand.heroVisualCaption })
                  : null,
                brand.heroVisualSubcaption
                  ? el("span", { className: "hero-portrait-sub", text: brand.heroVisualSubcaption })
                  : null,
              ])
            : null,
        ]),
      ])
    : el("div", { className: "hero-visual-col", "aria-hidden": "true" }, [
        el("div", { className: "hero-visual-glow" }),
        el("div", { className: "hero-visual-frame" }, [
          brand.heroVisual
            ? el("img", {
                src: brand.heroVisual,
                alt: "",
                className: "hero-visual-img",
                loading: "eager",
              })
            : null,
        ]),
        el("div", { className: "hero-visual-pill" }, [
          el("span", { className: "hero-pill-dot" }),
          el("span", {
            className: "hero-pill-region",
            text: String(brand.regionName || "EDUCATION").toUpperCase(),
          }),
          el("span", { className: "hero-pill-sep", text: "•" }),
          el("span", {
            className: "hero-pill-tag",
            text: String(brand.regionBadgeMeta || "ADOBE EXPRESS").toUpperCase(),
          }),
        ]),
      ]);

  const heroSection = el(
    "section",
    {
      className: isBackdrop ? "hero-banner has-backdrop" : "hero-banner",
      id: "student-top",
      "aria-label": `Welcome to ${brand.appName || "the student portal"}`,
    },
    isBackdrop
      ? [
          el("div", { className: "hero-backdrop-layer", "aria-hidden": "true" }, [
            el("img", {
              src: brand.heroVisual,
              alt: "",
              className: "hero-backdrop-img",
              loading: "eager",
            }),
          ]),
          el("div", { className: "hero-banner-container" }, [leftCol, rightCol]),
        ]
      : [
          el("div", { className: "hero-aurora-bg", "aria-hidden": "true" }, [
            el("span", { className: "aurora-orb aurora-orb-1" }),
            el("span", { className: "aurora-orb aurora-orb-2" }),
            el("span", { className: "aurora-orb aurora-orb-3" }),
          ]),
          el("div", { className: "hero-sparkles-container", "aria-hidden": "true" }, [
            el("span", { className: "hero-sparkle sparkle-1", text: "✦" }),
            el("span", { className: "hero-sparkle sparkle-2", text: "✧" }),
            el("span", { className: "hero-sparkle sparkle-3", text: "✦" }),
            el("span", { className: "hero-sparkle sparkle-4", text: "✧" }),
          ]),
          el("div", { className: "hero-banner-container" }, [leftCol, rightCol]),
        ]
  );

  // Continuous single-page Student Stream mode (Hero -> How to Login -> Activities Studio -> Download App)
  const mobileRoleBar = buildMobileRoleBar(config, "student");

  if (isStreamMode) {
    const howToLoginSection = el(
      "section",
      { className: "section-block", id: "student-how-to-login", "aria-labelledby": "home-how-to-login-title" },
      [
        el("div", { className: "section-heading-center" }, [
          el("span", { className: "hero-badge", text: loginCopy.badge || "Step-by-Step Guide" }),
          el("h2", {
            id: "home-how-to-login-title",
            className: "page-title",
            style: "font-size: clamp(1.68rem, 4vw, 2.5rem);",
            text: loginCopy.heading || "How to Login",
          }),
        ]),
        el("div", { className: "feature-split-card" }, [
          el("div", {}, [
            renderVideoPlayer(config.videos?.studentLogin, {
              fallbackTitle: "Fast Adobe Express Login Guide for Beginners",
              fallbackSubtitle: "Watch this walkthrough to sign in using your school Student ID.",
            }),
          ]),
          el("div", { className: "feature-split-copy" }, [
            el("h3", {
              className: "feature-split-lead",
              text:
                loginCopy.videoHeading ||
                "Sign in to Adobe Express in under two minutes using your school Student ID.",
            }),
            el("p", {
              className: "feature-split-body",
              text:
                loginCopy.videoDescription ||
                "Watch this quick walkthrough for beginners to see how to sign in to Adobe Express on your school computer, Chromebook, tablet, or phone. Get your Adobe Express official Student ID and password from your School Teacher.",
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
                [loginCopy.loginCtaLabel || "Go to Adobe Express Login", icon("externalLink", 16)]
              ),
            ]),
          ]),
        ]),
      ]
    );

    const activitiesBlock = renderStudentActivities(config)?.node || null;

    const appSection = renderAppDownload({
      data: config.appDownload?.student || {},
      video: null, // Clean compact card matching Image 4
      audience: "student",
      compact: true,
    });

    return {
      node: el("div", { className: "student-stream-root" }, [
        mobileRoleBar,
        heroSection,
        howToLoginSection,
        el("div", { className: "section-block" }, [activitiesBlock]),
        appSection,
      ]),
    };
  }

  // Standard multi-page template mode: Quick Action Cards
  let cardsSection = null;
  if (navItems.length > 0 && copy.showQuickCards !== false) {
    const gridClass =
      navItems.length === 1
        ? "cards-grid-1"
        : navItems.length === 2
        ? "cards-grid-2"
        : "cards-grid-3";

    const quickCopy = copy.quickCards || {};
    const cards = navItems.map((item) => {
      const cardData = quickCopy[item.key] || {};
      return el(
        "a",
        {
          className: "quick-card",
          href: `#${item.path}`,
        },
        [
          el(
            "div",
            { className: `quick-card-icon-wrap ${CARD_ACCENTS[item.key] || "accent-red"}` },
            [icon(item.icon, 26)]
          ),
          el("h2", { className: "quick-card-title", text: cardData.title || item.label }),
          el("p", { className: "quick-card-desc", text: cardData.description || "" }),
          el("div", { className: "quick-card-footer" }, [
            el("span", { text: cardData.ctaLabel || "Open" }),
            el("span", { className: "arrow-icon", "aria-hidden": "true" }, [icon("arrowRight", 16)]),
          ]),
        ]
      );
    });

    cardsSection = el("section", { className: "section-block" }, [
      el("div", { className: "section-heading-center" }, [
        el("h2", {
          className: "section-title",
          text: copy.cardsHeading || "Get Started",
        }),
        copy.cardsSubtitle
          ? el("p", { className: "section-desc", text: copy.cardsSubtitle })
          : null,
      ]),
      el("div", { className: gridClass }, cards),
    ]);
  }

  return {
    node: el("div", {}, [heroSection, cardsSection]),
  };
}
