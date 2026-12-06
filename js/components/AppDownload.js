/**
 * AppDownload Component (Shared across Student & Educator audiences)
 * Renders:
 *   - Badge, gradient heading, paragraph
 *   - Google Play & Apple App Store buttons (external, rel="noopener noreferrer")
 *   - Login help card opening a Modal with VideoPlayer for loginHelpVideo
 *   - Clickable Android & iOS QR tiles opening an enlarged QR modal
 *   - Optional audience app tutorial video card below
 */
import { el, sanitizeUrl } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { t } from "../config-loader.js";
import { openModal } from "./Modal.js";
import { renderVideoPlayer } from "./VideoPlayer.js";

function openQrModal({ label, imgSrc, storeLabel, storeUrl }) {
  const safeStore = sanitizeUrl(storeUrl, "");

  const frame = el("div", { className: "qr-large-frame" });
  if (imgSrc) {
    const img = el("img", { src: imgSrc, alt: `${label} code` });
    img.addEventListener("error", () => {
      frame.innerHTML = "";
      frame.appendChild(el("div", { className: "qr-missing" }, [icon("qrCode", 36), el("span", { text: "QR unavailable" })]));
    });
    frame.appendChild(img);
  } else {
    frame.appendChild(el("div", { className: "qr-missing" }, [icon("qrCode", 36), el("span", { text: "QR not configured" })]));
  }

  const body = el("div", { className: "qr-large" }, [
    frame,
    el("p", {
      className: "qr-large-caption",
      text: "Open your phone camera and point it at the code.",
    }),
    safeStore && safeStore !== "#"
      ? el(
          "a",
          {
            className: "btn btn-secondary btn-pill btn-block",
            href: safeStore,
            target: "_blank",
            rel: "noopener noreferrer",
          },
          [`Or open ${storeLabel}`, icon("externalLink", 16)]
        )
      : null,
  ]);

  openModal({
    badge: "Scan to Download",
    title: label,
    body,
    size: "sm",
  });
}

function buildQrTile({ label, imgSrc, platformIcon, storeLabel, storeUrl }) {
  const imgWrap = el("div", { className: "qr-img-wrap" });

  if (imgSrc) {
    const img = el("img", {
      src: imgSrc,
      alt: `${label} code`,
      loading: "lazy",
    });
    img.addEventListener("error", () => {
      imgWrap.innerHTML = "";
      imgWrap.appendChild(el("div", { className: "qr-missing" }, [icon("qrCode", 28), el("span", { text: "QR image" })]));
    });
    imgWrap.appendChild(img);
  } else {
    imgWrap.appendChild(el("div", { className: "qr-missing" }, [icon("qrCode", 28), el("span", { text: "Coming soon" })]));
  }

  return el(
    "button",
    {
      type: "button",
      className: "qr-tile",
      "aria-label": `${label}: enlarge`,
      onClick: () => openQrModal({ label, imgSrc, storeLabel, storeUrl }),
    },
    [
      el("span", { className: "qr-zoom", "aria-hidden": "true" }, [icon("zoomIn", 15)]),
      imgWrap,
      el("span", { className: "qr-label" }, [icon(platformIcon, 15), label]),
    ]
  );
}

/**
 * Render the shared AppDownload section for a given audience ("student" | "educator").
 */
export function renderAppDownload({ data = {}, video = null, audience = "student", compact = false } = {}) {
  const safePlay = sanitizeUrl(data.playStoreUrl, "");
  const safeApple = sanitizeUrl(data.appStoreUrl, "");

  // Store buttons
  const storeButtons = [];
  if (safePlay && safePlay !== "#") {
    storeButtons.push(
      el(
        "a",
        {
          className: "store-btn",
          href: safePlay,
          target: "_blank",
          rel: "noopener noreferrer",
          "aria-label": "Get it on Google Play (opens in a new tab)",
        },
        [
          icon("googlePlay", 24),
          el("span", { className: "store-btn-text" }, [
            el("small", { text: "Get it on" }),
            el("strong", { text: "Google Play" }),
          ]),
        ]
      )
    );
  }
  if (safeApple && safeApple !== "#") {
    storeButtons.push(
      el(
        "a",
        {
          className: "store-btn",
          href: safeApple,
          target: "_blank",
          rel: "noopener noreferrer",
          "aria-label": "Download on the App Store (opens in a new tab)",
        },
        [
          icon("apple", 26),
          el("span", { className: "store-btn-text" }, [
            el("small", { text: "Download on the" }),
            el("strong", { text: "App Store" }),
          ]),
        ]
      )
    );
  }

  // Login help card (hidden in compact stream mode or when loginHelpText is empty)
  const loginHelpModalSource = data.loginHelpVideo || video;
  const helpCard =
    !compact && data.loginHelpText
      ? el("div", { className: "help-card" }, [
        el("span", { className: "help-card-icon", "aria-hidden": "true" }, [icon("helpCircle", 22)]),
        el("div", { className: "help-card-text" }, [
          el("h3", {
            className: "help-card-title",
            text: data.loginHelpTitle || "Need help logging in on mobile?",
          }),
          el("p", { text: data.loginHelpText }),
        ]),
        el(
          "button",
          {
            type: "button",
            className: "btn btn-secondary btn-pill btn-sm",
            onClick: () => {
              const videoWrap = el("div", {}, [
                renderVideoPlayer(loginHelpModalSource, {
                  fallbackTitle: data.loginHelpTitle || "Mobile Login Guide",
                  fallbackSubtitle:
                    "Tutorial video coming soon. After installing the app, tap Sign In and choose your school account.",
                }),
              ]);
              openModal({
                badge: audience === "educator" ? "Educator Help" : "Student Help",
                title: data.loginHelpTitle || "Mobile Login Help",
                body: videoWrap,
                size: "lg",
                className: "modal-video",
              });
            },
          },
          [icon("play", 14), data.loginHelpButtonLabel || "Watch Help"]
        ),
      ])
    : null;

  // Left main column
  const mainCol = el("div", { className: "app-download-main" }, [
    data.badge
      ? el("span", { className: "hero-badge" }, [icon("sparkles", 15), data.badge])
      : null,
    el(compact ? "h2" : "h1", {
      className: "page-title app-download-title",
      text: data.heading || "Download Adobe Express",
    }),
    data.paragraph
      ? el("p", { className: "page-lead app-download-lead", text: data.paragraph })
      : null,
    storeButtons.length ? el("div", { className: "store-buttons" }, storeButtons) : null,
    helpCard,
  ]);

  // Right QR column
  const qrCard = el("aside", { className: "card qr-card", "aria-label": t("scanToDownload", "Scan to Download App") }, [
    el("h2", { className: "qr-card-title" }, [
      icon("qrCode", 20),
      t("scanToDownload", "Scan to Download App"),
    ]),
    el("p", {
      className: "qr-card-text",
      text: t("scanSubtitle", "Point your phone camera at a code to open the store."),
    }),
    el("div", { className: "qr-grid" }, [
      buildQrTile({
        label: "Android QR",
        imgSrc: data.qrAndroid,
        platformIcon: "googlePlay",
        storeLabel: "Google Play",
        storeUrl: data.playStoreUrl,
      }),
      buildQrTile({
        label: "iOS QR",
        imgSrc: data.qrIos,
        platformIcon: "apple",
        storeLabel: "App Store",
        storeUrl: data.appStoreUrl,
      }),
    ]),
    el("p", { className: "qr-hint" }, [
      icon("zoomIn", 14),
      t("tapToEnlarge", "Tap a code to enlarge it"),
    ]),
  ]);

  const card = el("section", { className: "app-download-card", id: "download-app" }, [
    el("div", { className: "app-download" }, [mainCol, qrCard]),
  ]);

  // Optional video walkthrough card for the app download route
  const videoSection = video
    ? el("section", { className: "video-tutorial-card" }, [
        el("div", { className: "video-tutorial-inner" }, [
          renderVideoPlayer(video, {
            showHeader: true,
            fallbackTitle: "Mobile App Walkthrough",
            fallbackSubtitle: "Tutorial video coming soon — download the app above to get started.",
          }),
        ]),
      ])
    : null;

  return el("div", { className: "app-download-view" }, [card, videoSection]);
}
