/**
 * UnderConstruction Lock Overlay Component
 * When `config.underConstruction.enabled === true`:
 *   - Displays a polished frosted-glass lock screen with tenant logo, brand title,
 *     and "Site Is Under Construction" notice
 *   - Completely freezes the underlying page (#app-shell inert, html/body frozen,
 *     blocks wheel, touchmove, and scroll keys — cannot be dismissed or entered)
 */
import { el } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { renderBrandLogo, renderBrandName } from "../utils/brand.js";

const SCROLL_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  "Space",
  " ",
]);

export function mountUnderConstruction(config) {
  const uc = config.underConstruction;
  if (!uc || uc.enabled !== true) return false;

  const brand = config.brand || {};
  const overlayRoot = document.getElementById("overlay-root") || document.body;

  // Freeze background app shell and lock viewport scroll
  const shell = document.getElementById("app-shell");
  if (shell) shell.inert = true;

  document.documentElement.classList.add("is-frozen");
  document.body.classList.add("is-frozen");

  // Prevent mouse wheel, touch scrolling, and keyboard scrolling
  const blockScrollEvent = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const blockKeyScroll = (e) => {
    if (SCROLL_KEYS.has(e.key) || e.key === "Tab") {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  window.addEventListener("wheel", blockScrollEvent, { passive: false, capture: true });
  window.addEventListener("touchmove", blockScrollEvent, { passive: false, capture: true });
  window.addEventListener("keydown", blockKeyScroll, { capture: true });

  // Build Adobe Express mark badge to pair cleanly beside the Chinmaya Vidyalaya crest
  const adobeBadge = el("span", { className: "uc-adobe-badge", "aria-hidden": "true" }, [
    el("span", { text: "Ae" }),
  ]);

  const card = el(
    "div",
    {
      className: "uc-card",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "uc-heading",
      "aria-describedby": "uc-desc",
    },
    [
      el("div", { className: "uc-aurora", "aria-hidden": "true" }, [
        el("span", { className: "uc-orb uc-orb-1" }),
        el("span", { className: "uc-orb uc-orb-2" }),
      ]),
      el("div", { className: "uc-inner" }, [
        // Logo Lockup
        el("div", { className: "uc-logo-row" }, [
          renderBrandLogo(brand, "uc-logo-box"),
          el("span", { className: "uc-logo-x", "aria-hidden": "true", text: "X" }),
          adobeBadge,
        ]),

        // Brand Title ("Chinmaya Vidyalaya X Adobe Express for Education")
        el("div", { className: "uc-brand-title" }, [
          renderBrandName(brand.appName, "uc-brand-name"),
        ]),

        // Pulsing Status Pill
        el("span", { className: "uc-badge" }, [
          el("span", { className: "live-dot", "aria-hidden": "true" }),
          uc.badge || "Under Construction",
        ]),

        // Main Heading
        el("h1", {
          id: "uc-heading",
          className: "uc-heading",
          text: uc.heading || "Site Is Under Construction",
        }),

        // Description
        el("p", {
          id: "uc-desc",
          className: "uc-desc",
          text:
            uc.description ||
            "We are building this portal and will be live shortly. Thank you for your patience.",
        }),

        // Bottom Status Pill (non-interactive, no enter/dismiss)
        el("div", { className: "uc-status-pill" }, [
          icon("lock", 15),
          el("span", { text: uc.statusText || "Coming Soon • Stay Tuned" }),
        ]),
      ]),
    ]
  );

  const screen = el("div", { className: "uc-overlay", id: "under-construction-overlay" }, [card]);
  overlayRoot.appendChild(screen);

  // Sync page title
  document.title = `${uc.badge || "Under Construction"} | ${brand.appName || "Education Portal"}`;

  return true;
}
