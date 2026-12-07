/**
 * Navbar Component
 * Renders and keeps synced:
 *   1. Sticky glassmorphic top header (Brand + Desktop Nav Links + Student/Educator Switch + Mobile Hamburger)
 *   2. Accessible right-side slide-in Mobile Drawer (<=992px, focus trap, Esc, backdrop click, scroll lock)
 *   3. Fixed Mobile Bottom Tab Bar (<=992px)
 *
 * Automatically adapts whenever a section (student / educator) or individual nav item
 * is disabled in the active tenant config.
 */
import { el, clear } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { renderBrandLogo, renderBrandName } from "../utils/brand.js";
import {
  getEnabledSections,
  getEnabledNavItems,
  getFirstEnabledRoute,
} from "../config-loader.js";
import { lockScroll, unlockScroll } from "./Modal.js";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

let drawerOpen = false;
let drawerCleanup = null;
let lastMenuTrigger = null;

// In-memory YouTube navbar alert tooltip lifecycle (resets cleanly on every page reload):
// "waiting" (promo modal open) -> "showing" (visible for 4s) -> "dismissed"
const YT_TIP_DURATION_MS = 4000;
let ytTipState = "waiting";
let ytTipTimer = null;
let ytTipShownAt = 0;
let ytPromoListenerBound = false;

function dismissYtNavbarTip(immediate = false) {
  ytTipState = "dismissed";
  if (ytTipTimer) {
    clearTimeout(ytTipTimer);
    ytTipTimer = null;
  }
  const tipEl = document.querySelector(".yt-nav-tip");
  if (!tipEl) return;
  if (immediate) {
    tipEl.remove();
    return;
  }
  tipEl.classList.add("is-hiding");
  setTimeout(() => {
    if (tipEl.parentNode) tipEl.remove();
  }, 240);
}

function revealYtNavbarTip() {
  if (ytTipState === "dismissed") return;
  const tipEl = document.querySelector(".yt-nav-tip");
  if (!tipEl) return;

  if (ytTipState === "waiting") {
    ytTipState = "showing";
    ytTipShownAt = Date.now();
  }

  tipEl.hidden = false;
  tipEl.classList.remove("is-hiding");

  const elapsed = Date.now() - ytTipShownAt;
  const remaining = Math.max(0, YT_TIP_DURATION_MS - elapsed);

  if (ytTipTimer) clearTimeout(ytTipTimer);
  if (remaining === 0) {
    dismissYtNavbarTip(false);
  } else {
    ytTipTimer = setTimeout(() => dismissYtNavbarTip(false), remaining);
  }
}

function bindYtPromoListener() {
  if (ytPromoListenerBound) return;
  ytPromoListenerBound = true;
  window.addEventListener("cv:yt-promo-closed", () => {
    if (ytTipState === "waiting") {
      setTimeout(() => revealYtNavbarTip(), 120);
    }
  });
}

function buildSectionSwitch(config, activeSection, extraClass = "") {
  const sections = getEnabledSections(config);
  if (sections.length <= 1) return null;

  return el(
    "nav",
    {
      className: `section-switch ${extraClass}`.trim(),
      "aria-label": "Choose Student or Educator",
    },
    sections.map((sec) =>
      el(
        "a",
        {
          href: `#${sec.homePath}`,
          "aria-current": activeSection === sec.key ? "true" : undefined,
          onClick: () => closeDrawer(),
        },
        [icon(sec.icon, 16), sec.label]
      )
    )
  );
}

export function closeDrawer({ restoreFocus = false } = {}) {
  if (!drawerOpen) return;
  drawerOpen = false;
  if (typeof drawerCleanup === "function") {
    drawerCleanup(restoreFocus);
    drawerCleanup = null;
  }
}

function openDrawer(config, currentPath, activeSection) {
  if (drawerOpen) return;
  drawerOpen = true;
  lastMenuTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const overlayRoot = document.getElementById("overlay-root") || document.body;
  const brand = config.brand || {};
  const enabledSections = getEnabledSections(config);

  const closeBtn = el(
    "button",
    {
      type: "button",
      className: "icon-btn",
      "aria-label": "Close navigation menu",
      onClick: () => closeDrawer({ restoreFocus: true }),
    },
    [icon("close", 22)]
  );

  const showHeaderLogo = brand.showHeaderLogo !== false && Boolean(brand.logo);
  const drawerHeader = el("div", { className: "drawer-header" }, [
    el("div", { className: "drawer-brand" }, [
      showHeaderLogo ? renderBrandLogo(brand, "brand-logo") : null,
      renderBrandName(brand.appName, "drawer-brand-name"),
    ]),
    closeBtn,
  ]);

  const drawerBodyChildren = [];
  const drawerSwitch = buildSectionSwitch(config, activeSection, "drawer-switch");
  if (drawerSwitch) drawerBodyChildren.push(drawerSwitch);

  const studentStreamAnchorMap = {
    "/student": "student-top",
    "/student/login": "student-how-to-login",
    "/student/activities": "student-activities",
    "/student/app": "download-app",
  };
  const educatorStreamAnchorMap = {
    "/educator": "educator-top",
    "/educator/login": "cpd-certificate-guide",
    "/educator/cpd": "cpd-portal-capsule",
    "/educator/app": "download-app",
  };

  enabledSections.forEach((sec) => {
    const isSecEducatorStream = sec.key === "educator" && Boolean(config.educator?.home?.streamMode);
    const isSecStudentStream = sec.key === "student" && Boolean(config.student?.home?.streamMode);
    const isSecStream = isSecEducatorStream || isSecStudentStream;
    const anchorMap = isSecEducatorStream ? educatorStreamAnchorMap : studentStreamAnchorMap;

    const navItems = getEnabledNavItems(config, sec.key);
    const homeLabel = sec.key === "student"
      ? config.student?.home?.pageTitle || "Student Home"
      : config.educator?.home?.pageTitle || "Educator Home";

    const links = isSecEducatorStream
      ? [
          { path: "/educator", label: homeLabel, icon: "home" },
          { path: "/educator/login", label: "CPD Certificate Guide", icon: "ribbon" },
          { path: "/educator/cpd", label: "Teacher CPD Portal", icon: "presentation" },
          { path: "/educator/app", label: "Download the App", icon: "smartphone" },
        ]
      : [
          { path: sec.homePath, label: homeLabel, icon: "home" },
          ...navItems,
        ];

    drawerBodyChildren.push(
      el("div", { className: "drawer-group" }, [
        el("div", {
          className: "drawer-group-title",
          text: `For ${sec.label}s`,
        }),
        el(
          "ul",
          {},
          links.map((item) =>
            el("li", {}, [
              el(
                "a",
                {
                  className: "drawer-link",
                  href: isSecStream ? `#${sec.homePath}` : `#${item.path}`,
                  "aria-current": currentPath === item.path ? "page" : undefined,
                  onClick: (e) => {
                    closeDrawer();
                    if (isSecStream && activeSection === sec.key) {
                      const targetId = anchorMap[item.path];
                      const targetEl = targetId ? document.getElementById(targetId) : null;
                      if (targetEl) {
                        e.preventDefault();
                        setTimeout(() => {
                          if (item.path === sec.homePath) {
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          } else {
                            targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
                          }
                        }, 180);
                      }
                    } else if (isSecStream && item.path !== sec.homePath) {
                      // Cross-section jump in stream mode: switch section then scroll once mounted
                      const targetId = anchorMap[item.path];
                      if (targetId && item.path !== sec.homePath) {
                        setTimeout(() => {
                          const nextEl = document.getElementById(targetId);
                          if (nextEl) nextEl.scrollIntoView({ behavior: "smooth", block: "start" });
                        }, 120);
                      }
                    }
                  },
                },
                [icon(item.icon, 18), item.label]
              ),
            ])
          )
        ),
      ])
    );
  });

  const drawer = el(
    "aside",
    {
      className: "drawer",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": "Site navigation",
    },
    [
      drawerHeader,
      el("div", { className: "drawer-body" }, drawerBodyChildren),
      brand.tagline ? el("div", { className: "drawer-footer", text: brand.tagline }) : null,
    ]
  );

  const backdrop = el("div", {
    className: "drawer-overlay",
    onClick: () => closeDrawer({ restoreFocus: true }),
  });

  const layer = el("div", { className: "drawer-layer" }, [backdrop, drawer]);

  function onKeyDown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeDrawer({ restoreFocus: true });
      return;
    }
    if (e.key === "Tab") {
      const focusable = Array.from(drawer.querySelectorAll(FOCUSABLE_SELECTOR));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  lockScroll();
  overlayRoot.appendChild(layer);
  document.addEventListener("keydown", onKeyDown);

  requestAnimationFrame(() => {
    layer.classList.add("is-open");
    closeBtn.focus();
  });

  drawerCleanup = (shouldRestoreFocus) => {
    document.removeEventListener("keydown", onKeyDown);
    layer.classList.remove("is-open");
    setTimeout(() => {
      layer.remove();
      unlockScroll();
      if (shouldRestoreFocus && lastMenuTrigger && document.contains(lastMenuTrigger)) {
        lastMenuTrigger.focus();
      }
    }, 260);
  };
}

/**
 * Render both the top sticky Header and the mobile Bottom Tab Bar for the current route.
 */
export function renderNavbar(config, currentPath, activeSection) {
  const headerRoot = document.getElementById("header-root");
  const bottomNavRoot = document.getElementById("bottom-nav-root");
  const brand = config.brand || {};
  const homeRoute = getFirstEnabledRoute(config);
  const navItems = getEnabledNavItems(config, activeSection);

  if (headerRoot) {
    clear(headerRoot);

    const showHeaderLogo = brand.showHeaderLogo !== false && Boolean(brand.logo);
    const showDesktopNav = brand.showDesktopNav !== false;
    const sectionHomeRoute = activeSection === "educator" ? "/educator" : "/student";

    const brandLink = el(
      "a",
      {
        className: "brand",
        href: `#${sectionHomeRoute}`,
        "aria-label": `${brand.appName || "Education Portal"}, home`,
        onClick: (e) => {
          if (currentPath === sectionHomeRoute) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        },
      },
      [
        showHeaderLogo ? renderBrandLogo(brand, "brand-logo") : null,
        renderBrandName(brand.appName, "brand-name"),
      ]
    );

    const desktopNav =
      showDesktopNav && navItems.length
        ? el(
            "nav",
            {
              className: "header-nav",
              "aria-label": `${activeSection === "educator" ? "Educator" : "Student"} navigation`,
            },
            navItems.map((item) =>
              el("a", {
                className: "nav-link",
                href: `#${item.path}`,
                text: item.label,
                "aria-current": currentPath === item.path ? "page" : undefined,
              })
            )
          )
        : null;

    const headerSwitch = buildSectionSwitch(config, activeSection, "header-switch");

    // Optional YouTube Tutorials navbar pill + 4-second auto-dismissing alert tooltip
    let ytNavWrap = null;
    const ytPromo = config.youtubePromo;
    if (ytPromo && ytPromo.enabled && ytPromo.showNavbarButton !== false) {
      bindYtPromoListener();

      const ytBtn = el(
        "a",
        {
          className: "yt-nav-btn",
          href: ytPromo.channelUrl || "https://www.youtube.com/@createjoyhappiness",
          target: "_blank",
          rel: "noopener noreferrer",
          "aria-label": `${ytPromo.navButtonLabel || "YouTube Tutorials"} (opens in a new tab)`,
          onClick: () => {
            if (typeof window.gtag === "function") {
              window.gtag("event", "youtube_tutorials_click", {
                source: "navbar",
                portal_section: activeSection,
              });
            }
            dismissYtNavbarTip(true);
          },
        },
        [
          el("span", {
            className: "yt-nav-icon",
            "aria-hidden": "true",
            html: `<svg width="20" height="15" viewBox="0 0 24 17" fill="none"><rect width="24" height="17" rx="4.5" fill="#FF0000"/><path d="M9.6 4.8L16.1 8.5L9.6 12.2V4.8Z" fill="#FFFFFF"/></svg>`,
          }),
          el("span", { className: "yt-label-full", text: ytPromo.navButtonLabel || "YouTube Tutorials" }),
          el("span", { className: "yt-label-short", text: ytPromo.navShortLabel || "YouTube" }),
        ]
      );

      const ytTip =
        ytTipState !== "dismissed"
          ? el(
              "div",
              {
                className: "yt-nav-tip",
                role: "note",
                hidden: ytTipState === "waiting",
              },
              [
                el("span", { className: "yt-nav-tip-arrow", "aria-hidden": "true" }),
                el("span", { className: "yt-nav-tip-dot", "aria-hidden": "true" }),
                el("span", {
                  className: "yt-nav-tip-text",
                  text:
                    ytPromo.navAlertText ||
                    "Subscribe on YouTube to explore Adobe Express independently.",
                }),
                el(
                  "button",
                  {
                    type: "button",
                    className: "yt-nav-tip-close",
                    "aria-label": "Dismiss YouTube tip",
                    onClick: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      dismissYtNavbarTip(false);
                    },
                  },
                  [icon("close", 13)]
                ),
              ]
            )
          : null;

      ytNavWrap = el("div", { className: "yt-nav-wrap" }, [ytBtn, ytTip]);
    }

    const menuBtn = el(
      "button",
      {
        type: "button",
        className: "icon-btn menu-btn",
        "aria-label": "Open navigation menu",
        "aria-expanded": "false",
        onClick: () => openDrawer(config, currentPath, activeSection),
      },
      [icon("menu", 22)]
    );

    const header = el("header", { className: "app-header" }, [
      el("div", { className: "header-container" }, [
        brandLink,
        desktopNav,
        el("div", { className: "header-right" }, [ytNavWrap, headerSwitch, menuBtn]),
      ]),
    ]);

    headerRoot.appendChild(header);

    // If tooltip is currently mid-countdown across a Student <-> Educator switch, keep remaining timer synced
    if (ytTipState === "showing") {
      revealYtNavbarTip();
    }
  }

  if (bottomNavRoot) {
    clear(bottomNavRoot);

    const secHomePath = activeSection === "educator" ? "/educator" : "/student";
    const isStudentStream =
      activeSection === "student" && Boolean(config.student?.home?.streamMode);
    const isEducatorStream =
      activeSection === "educator" && Boolean(config.educator?.home?.streamMode);
    const isStream = isStudentStream || isEducatorStream;

    const streamAnchorMap = isStudentStream
      ? {
          "/student": "student-top",
          "/student/login": "student-how-to-login",
          "/student/activities": "student-activities",
          "/student/app": "download-app",
        }
      : {
          "/educator": "educator-top",
          "/educator/login": "cpd-certificate-guide",
          "/educator/cpd": "cpd-portal-capsule",
          "/educator/app": "download-app",
        };

    const tabs = isEducatorStream
      ? [
          { path: "/educator", label: "Top", icon: "home" },
          { path: "/educator/login", label: "Guide", icon: "ribbon" },
          { path: "/educator/cpd", label: "CPD", icon: "presentation" },
          { path: "/educator/app", label: "Get App", icon: "smartphone" },
        ]
      : [
          { path: secHomePath, label: isStudentStream ? "Top" : "Home", icon: "home" },
          ...navItems.map((item) => ({
            path: item.path,
            label: item.shortLabel || item.label,
            icon: item.icon,
          })),
        ];

    const bottomNav = el(
      "nav",
      {
        className: "bottom-nav",
        "aria-label": "Mobile quick navigation",
      },
      [
        el(
          "ul",
          { className: "bottom-nav-list" },
          tabs.map((tab) =>
            el("li", {}, [
              el(
                "a",
                {
                  href: isStream ? `#${secHomePath}` : `#${tab.path}`,
                  "aria-current": currentPath === tab.path ? "page" : undefined,
                  onClick: isStream
                    ? (e) => {
                        const targetId = streamAnchorMap[tab.path];
                        const targetEl = targetId ? document.getElementById(targetId) : null;
                        if (targetEl) {
                          e.preventDefault();
                          if (tab.path === secHomePath) {
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          } else {
                            targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
                          }
                        }
                      }
                    : undefined,
                },
                [
                  el("span", { className: "tab-icon", "aria-hidden": "true" }, [icon(tab.icon, 20)]),
                  el("span", { text: tab.label }),
                ]
              ),
            ])
          )
        ),
      ]
    );

    bottomNavRoot.appendChild(bottomNav);
  }
}
