/**
 * Educator Home View (#/educator)
 * - Standard mode: Radiant hero banner + dynamic quick-action cards
 * - Stream mode (`educator.home.streamMode === true`):
 *     Hero Banner -> CPD Quick Certificate Guide -> CPD Spotlight Capsule ->
 *     Download the App card (continuous single-page flow)
 */
import { el, sanitizeUrl } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { getEnabledNavItems, getEnabledSections } from "../config-loader.js";
import { renderAppDownload } from "../components/AppDownload.js";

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
  const isStreamMode = Boolean(copy.streamMode);

  const heroActionNodes = [];
  if (isStreamMode) {
    if (copy.showPrimaryCta !== false) {
      const primaryUrl = sanitizeUrl(copy.primaryCtaUrl, expressUrl);
      heroActionNodes.push(
        el(
          "a",
          {
            className: "btn btn-primary btn-pill hero-action-btn",
            href: primaryUrl,
            target: "_blank",
            rel: "noopener noreferrer",
          },
          [
            icon("login", 18),
            copy.primaryCtaLabel || "Sign in",
            icon("externalLink", 15),
          ]
        )
      );
    }
  } else {
    if (copy.showPrimaryCta !== false && navMap.login) {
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
    if (copy.showExternalCta !== false) {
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
    }
    if (copy.showSecondaryCta !== false && navMap.cpd) {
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
    heroActionNodes.length ? el("div", { className: "hero-actions" }, heroActionNodes) : null,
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
            text: String(brand.regionBadgeMeta || "EDUCATOR HUB").toUpperCase(),
          }),
        ]),
      ]);

  const heroSection = el(
    "section",
    {
      className: isBackdrop ? "hero-banner has-backdrop" : "hero-banner",
      id: "educator-top",
      "aria-label": `Welcome educators to ${brand.appName || "the portal"}`,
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

  const mobileRoleBar = buildMobileRoleBar(config, "educator");

  // Continuous single-page Educator Stream mode:
  // Hero Banner -> CPD Quick Certificate Guide -> CPD Spotlight Capsule -> Download App
  if (isStreamMode) {
    const guide = copy.cpdGuide || {};
    const guideUrl = sanitizeUrl(guide.link, "https://aeskills.github.io/CPD-Certificate/");
    const guideTags = Array.isArray(guide.tags) ? guide.tags : [];

    const guideMedia = el(
      "a",
      {
        className: "cpd-guide-media",
        href: guideUrl,
        target: "_blank",
        rel: "noopener noreferrer",
        "aria-label": `${guide.heading || "CPD Quick Certificate Guide"} (opens in a new tab)`,
      },
      [
        guide.thumbnail
          ? el("img", {
              src: guide.thumbnail,
              alt: guide.thumbnailAlt || guide.heading || "CPD Quick Certificate Guide",
              className: "cpd-guide-img",
              loading: "lazy",
            })
          : null,
        el("span", { className: "cpd-guide-media-pill", "aria-hidden": "true" }, [
          "Open Quick Guide",
          icon("externalLink", 14),
        ]),
      ]
    );

    const guideCard = el("div", { className: "feature-split-card cpd-guide-card" }, [
      el("div", {}, [guideMedia]),
      el("div", { className: "feature-split-copy" }, [
        el("h3", {
          className: "feature-split-lead",
          text:
            guide.cardHeading ||
            "Get your official Adobe Express CPD Certificate in minutes.",
        }),
        el("p", {
          className: "feature-split-body",
          text:
            guide.cardBody ||
            "Follow this quick step-by-step guide to complete your educator CPD requirements and download your official Adobe Express for Education certificate.",
        }),
        guideTags.length
          ? el(
              "div",
              { className: "cpd-guide-tags" },
              guideTags.map((tag) => el("span", { className: "featured-tag-chip", text: tag }))
            )
          : null,
        el("div", { className: "feature-split-actions" }, [
          el(
            "a",
            {
              className: "btn btn-primary btn-pill cpd-guide-cta",
              href: guideUrl,
              target: "_blank",
              rel: "noopener noreferrer",
            },
            [
              icon("ribbon", 17),
              guide.buttonLabel || "Open CPD Quick Certificate Guide",
              icon("externalLink", 16),
            ]
          ),
        ]),
      ]),
    ]);

    const capsule = copy.cpdCapsule || {};
    const cpdCapsule =
      capsule.enabled !== false && capsule.link
        ? el(
            "section",
            {
              className: "aim-capsule-banner is-spotlight",
              id: "cpd-portal-capsule",
              "aria-label": capsule.heading || "Visit CPD Teacher Training Portal",
            },
            [
              el("div", { className: "aim-capsule-left" }, [
                el("span", { className: "aim-capsule-star", "aria-hidden": "true" }, [
                  icon("presentation", 24),
                ]),
                el("div", { className: "aim-capsule-copy" }, [
                  el("div", { className: "aim-capsule-title-row" }, [
                    el("span", {
                      className: "aim-capsule-heading",
                      text: capsule.heading || "To Explore Teacher Training, Visit CPD",
                    }),
                    capsule.tag
                      ? el("span", { className: "aim-capsule-tag", text: capsule.tag })
                      : null,
                  ]),
                  capsule.subtitle
                    ? el("p", { className: "aim-capsule-text", text: capsule.subtitle })
                    : null,
                ]),
              ]),
              el(
                "a",
                {
                  className: "aim-capsule-btn",
                  href: sanitizeUrl(capsule.link, "https://aeskills.github.io/CPD/"),
                  target: "_blank",
                  rel: "noopener noreferrer",
                },
                [capsule.buttonLabel || "Click Here", icon("externalLink", 16)]
              ),
            ]
          )
        : null;

    const cpdGuideSection = el(
      "section",
      {
        className: "section-block",
        id: "cpd-certificate-guide",
        "aria-labelledby": "educator-cpd-guide-title",
      },
      [
        el("div", { className: "section-heading-center" }, [
          el("span", { className: "hero-badge" }, [
            icon("ribbon", 15),
            guide.badge || "Educator Quick Guide",
          ]),
          el("h2", {
            id: "educator-cpd-guide-title",
            className: "page-title",
            style: "font-size: clamp(1.68rem, 4vw, 2.55rem);",
            text: guide.heading || "CPD Quick Certificate Guide",
          }),
          guide.lead ? el("p", { className: "page-lead", text: guide.lead }) : null,
        ]),
        guideCard,
        cpdCapsule,
      ]
    );

    const appSection = renderAppDownload({
      data: config.appDownload?.educator || {},
      video: null,
      audience: "educator",
      compact: true,
    });

    return {
      node: el("div", { className: "educator-stream-root" }, [
        mobileRoleBar,
        heroSection,
        cpdGuideSection,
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
