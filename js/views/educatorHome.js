/**
 * Educator Home View (#/educator)
 * Radiant hero banner matching the reference Educator Hero + dynamic quick-action cards
 * adapting automatically to enabled Educator nav items.
 */
import { el, sanitizeUrl } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { getEnabledNavItems } from "../config-loader.js";

const CARD_ACCENTS = {
  login: "accent-red",
  cpd: "accent-indigo",
  app: "accent-teal",
};

export function renderEducatorHome(config) {
  const brand = config.brand || {};
  const copy = config.educator?.home || {};
  const navItems = getEnabledNavItems(config, "educator");
  const navMap = Object.fromEntries(navItems.map((i) => [i.key, i]));
  const expressUrl = sanitizeUrl(brand.adobeExpressUrl, "https://new.express.adobe.com/");

  const heroActionNodes = [];
  if (navMap.login) {
    heroActionNodes.push(
      el(
        "a",
        {
          className: "btn btn-primary btn-pill hero-action-btn",
          href: `#${navMap.login.path}`,
        },
        [icon("users", 18), copy.primaryCtaLabel || navMap.login.label]
      )
    );
  }
  heroActionNodes.push(
    el(
      "a",
      {
        className: `btn ${heroActionNodes.length ? "btn-secondary" : "btn-primary"} btn-pill hero-action-btn`,
        href: expressUrl,
        target: "_blank",
        rel: "noopener noreferrer",
      },
      [icon("externalLink", 17), copy.externalCtaLabel || "Sign In"]
    )
  );
  if (navMap.cpd) {
    heroActionNodes.push(
      el(
        "a",
        {
          className: "btn btn-secondary btn-pill hero-action-btn",
          href: `#${navMap.cpd.path}`,
        },
        [icon("presentation", 17), copy.secondaryCtaLabel || navMap.cpd.label]
      )
    );
  }

  const leftCol = el("div", { className: "hero-banner-copy" }, [
    el("span", { className: "hero-badge" }, [
      icon("presentation", 16),
      copy.badge || "For Educators",
    ]),
    el("h1", {
      className: "hero-banner-title",
      text: copy.heading || brand.appName || "Adobe Express for Education",
    }),
    el("p", {
      className: "hero-tagline",
      text: copy.tagline || brand.tagline || "",
    }),
    el("div", { className: "hero-actions" }, heroActionNodes),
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
        text: String(brand.regionBadgeMeta || "EDUCATOR HUB").toUpperCase(),
      }),
    ]),
  ]);

  const heroSection = el(
    "section",
    {
      className: "hero-banner",
      "aria-label": `Welcome educators to ${brand.appName || "the portal"}`,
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
          text: copy.cardsHeading || "Educator Resources",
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
