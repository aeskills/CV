/**
 * ContentCard Component
 * Whole card is a single accessible link opening in a new tab with rel="noopener noreferrer".
 * Supports any number of cards, arbitrary titles/descriptions, optional badges/tags,
 * query-string URLs, and lazy-loaded thumbnails with graceful fallback.
 */
import { el, sanitizeUrl } from "../utils/dom.js";
import { icon } from "../utils/icons.js";

const BADGE_TONE_CLASS = {
  red: "",
  blue: "tile-badge-blue",
  teal: "tile-badge-teal",
  amber: "tile-badge-amber",
};

export function renderContentCard(card = {}) {
  const title = card.title || "Untitled Resource";
  const description = card.description || "";
  const buttonLabel = card.buttonLabel || "Open Portal";
  const href = sanitizeUrl(card.link, "#");
  const isExternal = /^https?:\/\//i.test(href);

  // Thumbnail container
  const thumbWrap = el("div", { className: "content-card-thumb" });

  if (card.badge) {
    const toneClass = BADGE_TONE_CLASS[card.badgeTone] || "";
    thumbWrap.appendChild(
      el("span", {
        className: `tile-badge ${toneClass}`.trim(),
        text: card.badge,
      })
    );
  }

  if (card.thumbnail) {
    const img = el("img", {
      src: card.thumbnail,
      alt: `${title} preview`,
      loading: "lazy",
      decoding: "async",
    });
    img.addEventListener("error", () => {
      img.replaceWith(el("div", { className: "thumb-fallback", text: title }));
    });
    thumbWrap.appendChild(img);
  } else {
    thumbWrap.appendChild(el("div", { className: "thumb-fallback", text: title }));
  }

  // Body content
  const bodyChildren = [
    el("h3", { className: "content-card-title", text: title }),
    description ? el("p", { className: "content-card-desc", text: description }) : null,
  ];

  if (Array.isArray(card.tags) && card.tags.length > 0) {
    bodyChildren.push(
      el(
        "div",
        { className: "content-card-tags" },
        card.tags.map((tag) => el("span", { className: "featured-tag-chip", text: tag }))
      )
    );
  }

  bodyChildren.push(
    el("span", { className: "btn btn-primary btn-pill content-card-cta", "aria-hidden": "true" }, [
      buttonLabel,
      icon("externalLink", 16),
    ])
  );

  const linkAttrs = {
    className: "content-card",
    href,
    "aria-label": `${title} — ${buttonLabel}${isExternal ? " (opens in a new tab)" : ""}`,
  };
  if (isExternal) {
    linkAttrs.target = "_blank";
    linkAttrs.rel = "noopener noreferrer";
  }

  return el("a", linkAttrs, [
    thumbWrap,
    el("div", { className: "content-card-body" }, bodyChildren),
  ]);
}
