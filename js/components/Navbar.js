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

  enabledSections.forEach((sec) => {
    const navItems = getEnabledNavItems(config, sec.key);
    const homeLabel = sec.key === "student"
      ? config.student?.home?.pageTitle || "Student Home"
      : config.educator?.home?.pageTitle || "Educator Home";

    const links = [
      { path: sec.homePath, label: homeLabel, icon: "home" },
      ...navItems,
    ];

    drawerBodyChildren.push(
      el("div", { className: "drawer-group" }, [
        el("div", {
          className: "drawer-group-title",
          text: sec.key === "student" ? `For ${sec.label}s` : `For ${sec.label}s`,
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
                  href: `#${item.path}`,
                  "aria-current": currentPath === item.path ? "page" : undefined,
                  onClick: () => closeDrawer(),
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

    const brandLink = el(
      "a",
      {
        className: "brand",
        href: `#${homeRoute}`,
        "aria-label": `${brand.appName || "Education Portal"}, home`,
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
        el("div", { className: "header-right" }, [headerSwitch, menuBtn]),
      ]),
    ]);

    headerRoot.appendChild(header);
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
