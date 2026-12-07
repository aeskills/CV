/**
 * Hash Router
 * Routes:
 *   #/student, #/student/login, #/student/activities, #/student/app
 *   #/educator, #/educator/login, #/educator/cpd, #/educator/app
 *
 * Behaviour:
 *   - Empty hash -> redirects to first enabled route
 *   - Known route disabled in tenant config -> redirects to first enabled route
 *   - Unknown route -> renders friendly 404 with "Go home"
 *   - Sets document.title = "<Page> | <brand.appName>"
 *   - Updates aria-live route announcer, body[data-section], navbar active state
 *   - Closes modals/drawer and scrolls to top on every navigation
 */
import { clear } from "./utils/dom.js";
import { getFirstEnabledRoute, isRouteEnabled } from "./config-loader.js";
import { renderNavbar, closeDrawer } from "./components/Navbar.js";
import { closeActiveModal } from "./components/Modal.js";

import { renderStudentHome } from "./views/studentHome.js";
import { renderStudentLogin } from "./views/studentLogin.js";
import { renderStudentActivities } from "./views/studentActivities.js";
import { renderAppDownloadView } from "./views/appDownload.js";
import { renderEducatorHome } from "./views/educatorHome.js";
import { renderEducatorLogin } from "./views/educatorLogin.js";
import { renderEducatorCpd } from "./views/educatorCpd.js";
import { renderNotFound } from "./views/notFound.js";

const KNOWN_ROUTES = {
  "/student": {
    section: "student",
    getTitle: (cfg) => cfg.student?.home?.pageTitle || "Student Home",
    render: (cfg) => renderStudentHome(cfg),
  },
  "/student/login": {
    section: "student",
    getTitle: (cfg) => cfg.sections?.student?.nav?.login?.label || cfg.student?.login?.pageTitle || "How to Login",
    render: (cfg) => renderStudentLogin(cfg),
  },
  "/student/activities": {
    section: "student",
    getTitle: (cfg) => cfg.sections?.student?.nav?.activities?.label || cfg.student?.activities?.pageTitle || "Student Activities",
    render: (cfg) => renderStudentActivities(cfg),
  },
  "/student/app": {
    section: "student",
    getTitle: (cfg) => cfg.sections?.student?.nav?.app?.label || cfg.student?.app?.pageTitle || "Download the App",
    render: (cfg) => renderAppDownloadView(cfg, { audience: "student" }),
  },
  "/educator": {
    section: "educator",
    getTitle: (cfg) => cfg.educator?.home?.pageTitle || "Educator Home",
    render: (cfg) => renderEducatorHome(cfg),
  },
  "/educator/login": {
    section: "educator",
    getTitle: (cfg) => cfg.sections?.educator?.nav?.login?.label || cfg.educator?.login?.pageTitle || "Teacher Login",
    render: (cfg) => renderEducatorLogin(cfg),
  },
  "/educator/cpd": {
    section: "educator",
    getTitle: (cfg) => cfg.sections?.educator?.nav?.cpd?.label || cfg.educator?.cpd?.pageTitle || "Teacher Training / CPD",
    render: (cfg) => renderEducatorCpd(cfg),
  },
  "/educator/app": {
    section: "educator",
    getTitle: (cfg) => cfg.sections?.educator?.nav?.app?.label || cfg.educator?.app?.pageTitle || "Download the App",
    render: (cfg) => renderAppDownloadView(cfg, { audience: "educator" }),
  },
};

function parseHashPath() {
  const rawHash = window.location.hash || "";
  if (!rawHash || rawHash === "#" || rawHash === "#/") {
    return "";
  }
  const withoutHash = rawHash.replace(/^#/, "");
  // Allow optional in-page query/fragment suffixes cleanly
  const pathOnly = withoutHash.split("?")[0].split("#")[0];
  const normalized = pathOnly.startsWith("/") ? pathOnly : `/${pathOnly}`;
  return normalized.length > 1 ? normalized.replace(/\/+$/, "") : normalized;
}

const LAST_SECTION_KEY = "cv_last_section_v1";

function getPreferredHomeRoute(config) {
  try {
    const saved = sessionStorage.getItem(LAST_SECTION_KEY);
    if (saved === "educator" && config.sections?.educator?.enabled) {
      return "/educator";
    }
    if (saved === "student" && config.sections?.student?.enabled) {
      return "/student";
    }
  } catch {
    // Ignore storage access errors
  }
  return getFirstEnabledRoute(config);
}

export function createRouter(config) {
  let currentCleanup = null;

  function renderCurrentRoute() {
    const viewRoot = document.getElementById("view-root");
    const announcer = document.getElementById("route-announcer");
    if (!viewRoot) return;

    const preferredHome = getPreferredHomeRoute(config);
    const path = parseHashPath();

    // Empty hash -> stay on last active section (e.g. /educator) or first enabled route
    if (!path) {
      window.location.replace(`${window.location.pathname}${window.location.search}#${preferredHome}`);
      return;
    }

    // Known route that is disabled for this tenant -> redirect cleanly to active section home
    if (KNOWN_ROUTES[path] && !isRouteEnabled(config, path)) {
      window.location.replace(`${window.location.pathname}${window.location.search}#${preferredHome}`);
      return;
    }

    // Teardown previous view & close open overlays
    if (typeof currentCleanup === "function") {
      currentCleanup();
      currentCleanup = null;
    }
    closeDrawer();
    closeActiveModal();

    const routeDef = KNOWN_ROUTES[path];
    const appName = config.brand?.appName || "Adobe Express for Education";
    let section;
    let pageTitle;
    let rendered;

    if (routeDef) {
      section = routeDef.section;
      pageTitle = routeDef.getTitle(config);
      rendered = routeDef.render(config);
    } else {
      // Unknown route -> friendly 404
      section = config.sections?.student?.enabled ? "student" : "educator";
      pageTitle = "Page Not Found";
      rendered = renderNotFound(config);
    }

    document.body.dataset.section = section;
    try {
      sessionStorage.setItem(LAST_SECTION_KEY, section);
    } catch {
      // Ignore storage access errors
    }
    if (config.underConstruction?.enabled) {
      document.title = `${config.underConstruction.badge || "Under Construction"} | ${appName}`;
    } else {
      document.title = `${pageTitle} | ${appName}`;
    }

    // Re-trigger smooth view fade-in animation
    clear(viewRoot);
    viewRoot.classList.remove("view-root");
    void viewRoot.offsetWidth;
    viewRoot.classList.add("view-root");

    if (rendered?.node) {
      viewRoot.appendChild(rendered.node);
    }
    if (typeof rendered?.cleanup === "function") {
      currentCleanup = rendered.cleanup;
    }

    renderNavbar(config, routeDef ? path : "", section);

    if (announcer) {
      announcer.textContent = `${pageTitle}, ${appName}`;
    }

    // Scroll to top on navigation
    window.scrollTo({ top: 0, behavior: "instant" });

    // GA4 page_view on initial load and SPA navigation
    if (typeof window.gtag === "function" && config.analytics?.ga4MeasurementId) {
      window.gtag("event", "page_view", {
        page_title: document.title,
        page_location: window.location.href,
        page_path: `${window.location.pathname}#${path}`,
        portal_section: section,
      });
    }
  }

  function start() {
    window.addEventListener("hashchange", renderCurrentRoute);
    renderCurrentRoute();
  }

  return { start, renderCurrentRoute };
}
