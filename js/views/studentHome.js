/**
 * Student Home View (#/student)
 * Radiant hero banner matching the reference design + dynamic quick-action cards
 * that automatically adapt to enabled Student nav items.
 */
import { el, sanitizeUrl } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { getEnabledNavItems } from "../config-loader.js";

const CARD_ACCENTS = {
  login: "accent-red",
  activities: "accent-indigo",
  app: "accent-teal",
};

export function renderStudentHome(config) {
  const brand = config.brand || {};
  const copy = config.student?.home || {};
  const navItems = getEnabledNavItems(config, "student");
  const navMap = Object.fromEntries(navItems.map((i) => [i.key, i]));

  // Hero primary & secondary buttons adapt to enabled routes
  const heroActionNodes = [];
  if (navMap.activities) {
    heroActionNodes.push(
      el(
        "a",
        {
          className: "btn btn-primary btn-pill hero-action-btn",
          href: `#${navMap.activities.path}`,
        },
        [icon("ribbon", 18), copy.primaryCtaLabel || navMap.activities.label]
      )
    );
  }
  if (navMap.login) {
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

  const rightCol = el("div", { className: "hero-visual-col", "aria-hidden": "true" }, [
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
      className: "hero-banner",
      "aria-label": `Welcome to ${brand.appName || "the student portal"}`,
    },
    [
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

  // Quick Action Cards adapting automatically to enabled nav items
  let cardsSection = null;
  if (navItems.length > 0) {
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
