/**
 * VideoPlayer Component
 * Accepts either a URL string or a config object { url, title, subtitle, poster, badge }.
 * - Empty URL -> renders the polished "Tutorial video coming soon" slot
 * - YouTube URL -> privacy-enhanced youtube-nocookie embed (or click-to-play poster facade)
 * - Google Drive URL -> /preview iframe embed
 * - Direct MP4 / WebM / Ogg URL -> native responsive HTML5 <video>
 */
import { el, sanitizeUrl } from "../utils/dom.js";
import { icon } from "../utils/icons.js";

function normalizeVideoConfig(input, defaults = {}) {
  if (typeof input === "string") {
    return {
      url: input.trim(),
      title: defaults.title || "Tutorial Video",
      subtitle: defaults.subtitle || "Tutorial video coming soon.",
      poster: defaults.poster || "",
      badge: defaults.badge || "",
    };
  }
  const obj = input && typeof input === "object" ? input : {};
  return {
    url: String(obj.url || "").trim(),
    title: obj.title || defaults.title || "Tutorial Video",
    subtitle: obj.subtitle || defaults.subtitle || "Tutorial video coming soon.",
    poster: String(obj.poster || defaults.poster || "").trim(),
    badge: obj.badge || defaults.badge || "",
  };
}

/**
 * Parse a video URL into a normalized player descriptor.
 */
export function parseVideoSource(rawUrl) {
  const safe = sanitizeUrl(rawUrl, "");
  if (!safe || safe === "#") return null;

  try {
    const url = new URL(safe, window.location.href);
    const host = url.hostname.toLowerCase();

    // YouTube standard, short, embed, shorts
    if (host.includes("youtube.com") || host.includes("youtu.be") || host.includes("youtube-nocookie.com")) {
      let videoId = "";
      if (host.includes("youtu.be")) {
        videoId = url.pathname.replace(/^\/+/, "").split("/")[0];
      } else if (url.pathname.startsWith("/embed/")) {
        videoId = url.pathname.split("/embed/")[1]?.split("/")[0] || "";
      } else if (url.pathname.startsWith("/shorts/")) {
        videoId = url.pathname.split("/shorts/")[1]?.split("/")[0] || "";
      } else {
        videoId = url.searchParams.get("v") || "";
      }

      if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          type: "iframe",
          provider: "youtube",
          embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
          autoplayUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&autoplay=1`,
        };
      }
    }

    // Google Drive file share URL
    if (host.includes("drive.google.com")) {
      const match = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const id = match?.[1] || url.searchParams.get("id");
      if (id) {
        return {
          type: "iframe",
          provider: "drive",
          embedUrl: `https://drive.google.com/file/d/${id}/preview`,
          autoplayUrl: `https://drive.google.com/file/d/${id}/preview`,
        };
      }
    }

    // Direct HTML5 video file
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url.pathname)) {
      return {
        type: "video",
        provider: "direct",
        src: url.href,
      };
    }

    // Fallback iframe for other embeddable HTTPS video URLs
    if (url.protocol === "https:" || url.protocol === "http:") {
      return {
        type: "iframe",
        provider: "embed",
        embedUrl: url.href,
        autoplayUrl: url.href,
      };
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Render the VideoPlayer component.
 */
export function renderVideoPlayer(videoInput, { showHeader = false, fallbackTitle = "", fallbackSubtitle = "" } = {}) {
  const cfg = normalizeVideoConfig(videoInput, {
    title: fallbackTitle || "Tutorial video coming soon",
    subtitle: fallbackSubtitle || "A guided video walkthrough for this section will be added shortly.",
  });

  const source = parseVideoSource(cfg.url);

  const buildHeader = () =>
    el("div", { className: "video-card-header" }, [
      el("span", { className: "video-card-label" }, [
        el("span", { className: "live-dot", "aria-hidden": "true" }),
        cfg.title,
      ]),
      cfg.badge ? el("span", { className: "must-watch-badge", text: cfg.badge }) : null,
    ]);

  // Empty URL -> Polished "Tutorial video coming soon" placeholder slot
  if (!source) {
    const slot = el("div", { className: "video-slot", role: "region", "aria-label": cfg.title }, [
      el("div", { className: "video-slot-play", "aria-hidden": "true" }, [icon("play", 24)]),
      el("p", { className: "video-slot-title", text: cfg.title || "Tutorial video coming soon" }),
      el("p", {
        className: "video-slot-sub",
        text: cfg.subtitle || "A step-by-step video walkthrough will appear here once configured.",
      }),
    ]);

    if (!showHeader) return slot;
    return el("div", { className: "video-card" }, [buildHeader(), slot]);
  }

  const frame = el("div", { className: "video-frame" });

  const mountPlayer = (autoplay = false) => {
    frame.innerHTML = "";
    if (source.type === "video") {
      const videoEl = el("video", {
        src: source.src,
        controls: true,
        playsinline: true,
        preload: "metadata",
        poster: cfg.poster || undefined,
        autoplay: autoplay || undefined,
      });
      videoEl.textContent = "Your browser does not support HTML5 video playback.";
      frame.appendChild(videoEl);
    } else {
      const iframe = el("iframe", {
        src: autoplay ? source.autoplayUrl : source.embedUrl,
        title: cfg.title || "Tutorial video",
        loading: "lazy",
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
        allowfullscreen: true,
        referrerpolicy: "strict-origin-when-cross-origin",
      });
      frame.appendChild(iframe);
    }
  };

  // Click-to-play custom poster facade when a poster image is configured
  if (cfg.poster) {
    const posterBtn = el(
      "button",
      {
        type: "button",
        className: "video-poster",
        "aria-label": `Play video: ${cfg.title}`,
        onClick: () => mountPlayer(true),
      },
      [
        el("img", {
          src: cfg.poster,
          alt: cfg.title,
          className: "video-poster-img",
          loading: "lazy",
        }),
        el("span", { className: "video-poster-play", "aria-hidden": "true" }, [icon("play", 28)]),
      ]
    );
    frame.appendChild(posterBtn);
  } else {
    mountPlayer(false);
  }

  if (!showHeader) return frame;
  return el("div", { className: "video-card" }, [buildHeader(), frame]);
}
