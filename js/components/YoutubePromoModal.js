/**
 * YouTube Channel Promotion Modal ("Create Joy Happiness" / @createjoyhappiness)
 * Shown on every fresh page load / reload for Student & Educator views when enabled
 * in tenant config (`config.youtubePromo.enabled === true`).
 * Dispatches `cv:yt-promo-closed` on dismissal so the navbar tooltip can appear next.
 */
import { el, sanitizeUrl } from "../utils/dom.js";
import { lockScroll, unlockScroll } from "./Modal.js";

function createYoutubePlaySvg(width = 44, height = 31) {
  const wrap = document.createElement("span");
  wrap.className = "yt-promo-logo-icon";
  wrap.setAttribute("aria-hidden", "true");
  wrap.innerHTML = `<svg width="${width}" height="${height}" viewBox="0 0 36 26" fill="none"><rect width="36" height="26" rx="7" fill="#FF0000"/><path d="M14.8 7.8L24.2 13L14.8 18.2V7.8Z" fill="#FFFFFF"/></svg>`;
  return wrap;
}

export function mountYoutubePromo(config) {
  const promo = config?.youtubePromo;
  if (!promo || !promo.enabled || config?.underConstruction?.enabled) {
    window.dispatchEvent(new CustomEvent("cv:yt-promo-closed"));
    return;
  }

  const overlayRoot = document.getElementById("overlay-root") || document.body;
  const subscribeUrl = sanitizeUrl(
    promo.subscribeUrl || promo.channelUrl,
    "https://www.youtube.com/@createjoyhappiness?sub_confirmation=1"
  );
  const pills =
    Array.isArray(promo.highlights) && promo.highlights.length
      ? promo.highlights
      : ["🎬 Quick Tutorials", "✨ AI Creativity Tips", "📡 Live Sessions"];

  const previouslyFocused =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;

  let isClosed = false;
  function closePromo() {
    if (isClosed) return;
    isClosed = true;
    document.removeEventListener("keydown", onKeyDown);
    layer.classList.remove("is-open");
    setTimeout(() => {
      layer.remove();
      unlockScroll();
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
      window.dispatchEvent(new CustomEvent("cv:yt-promo-closed"));
    }, 200);
  }

  function onKeyDown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      closePromo();
    }
  }

  const closeBtn = el(
    "button",
    {
      type: "button",
      className: "yt-promo-close",
      "aria-label": "Close YouTube channel spotlight",
      onClick: closePromo,
    },
    [
      el("span", {
        html: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
      }),
    ]
  );

  const subscribeBtn = el(
    "a",
    {
      className: "yt-promo-sub-btn",
      href: subscribeUrl,
      target: "_blank",
      rel: "noopener noreferrer",
      onClick: () => {
        if (typeof window.gtag === "function") {
          window.gtag("event", "youtube_subscribe_click", {
            source: "promo_modal",
            channel: promo.channelHandle || "@createjoyhappiness",
          });
        }
        closePromo();
      },
    },
    [
      el("span", {
        className: "yt-promo-sub-circle",
        "aria-hidden": "true",
        html: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="8 5 19 12 8 19 8 5"/></svg>`,
      }),
      el("span", { text: promo.ctaLabel || "Subscribe on YouTube" }),
      el("span", {
        "aria-hidden": "true",
        html: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><polyline points="7 7 17 7 17 17"/></svg>`,
      }),
    ]
  );

  const continueBtn = el(
    "button",
    {
      type: "button",
      className: "yt-promo-continue",
      onClick: closePromo,
    },
    [promo.continueLabel || "Continue to Portal →"]
  );

  const card = el(
    "div",
    {
      className: "yt-promo-card",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "yt-promo-heading",
    },
    [
      el("div", { className: "yt-promo-banner" }, [
        el("div", { className: "yt-promo-banner-top" }, [
          el("span", { className: "yt-promo-channel-pill" }, [
            el("span", { className: "yt-live-dot", "aria-hidden": "true" }),
            promo.badge || "YOUTUBE CHANNEL",
          ]),
          closeBtn,
        ]),
        el("div", { className: "yt-promo-channel-row" }, [
          createYoutubePlaySvg(44, 31),
          el("div", { className: "yt-promo-channel-meta" }, [
            el("div", {
              className: "yt-promo-channel-name",
              text: promo.channelName || "Create Joy Happiness",
            }),
            el("div", {
              className: "yt-promo-channel-handle",
              text: promo.channelHandle || "@createjoyhappiness",
            }),
          ]),
        ]),
      ]),

      el("div", { className: "yt-promo-body" }, [
        el("h2", {
          id: "yt-promo-heading",
          className: "yt-promo-title",
          text: promo.heading || "Explore Adobe Express Independently!",
        }),
        el("p", {
          className: "yt-promo-desc",
          text:
            promo.description ||
            "Subscribe to our YouTube channel for Adobe Express tutorials, AI design tips, and live learning sessions for students & teachers.",
        }),
        el(
          "div",
          { className: "yt-promo-chips" },
          pills.map((label) => el("span", { className: "yt-promo-chip", text: label }))
        ),
        el("div", { className: "yt-promo-cta-wrap" }, [subscribeBtn]),
        continueBtn,
      ]),
    ]
  );

  const backdrop = el("div", {
    className: "yt-promo-backdrop",
    onClick: closePromo,
  });

  const layer = el("div", { className: "yt-promo-layer" }, [backdrop, card]);

  setTimeout(() => {
    if (isClosed) return;
    lockScroll();
    overlayRoot.appendChild(layer);
    document.addEventListener("keydown", onKeyDown);
    requestAnimationFrame(() => {
      layer.classList.add("is-open");
      subscribeBtn.focus();
    });
  }, 300);
}
