/**
 * Tenant Configuration Loader
 * - Resolves tenant slug from ?tenant=<slug> (for live previews) or /config/active.js
 * - Falls back safely to "sample" with a console warning when unknown/invalid
 * - Applies CSS variable theme overrides, favicon, Open-Graph tags, dynamic PWA manifest,
 *   and optional GA4 runtime injection
 */
import { ACTIVE_TENANT } from "../config/active.js";
import sampleConfig from "../config/tenants/sample.js";

const SLUG_PATTERN = /^[a-z0-9][a-z0-9_-]{0,63}$/i;

const THEME_TOKEN_MAP = {
  primary: "--color-primary",
  primaryHover: "--color-primary-hover",
  primaryDeep: "--color-primary-deep",
  primaryDarker: "--color-primary-darker",
  accent: "--color-accent",
  accentHover: "--color-accent-hover",
  accentActive: "--color-accent-active",
  accentSoft: "--color-accent-soft",
  accentInk: "--color-accent-ink",
  bgMain: "--color-bg-main",
  surface: "--color-surface",
  surfaceElevated: "--color-surface-elevated",
  surfaceMuted: "--color-surface-muted",
  surfaceSunken: "--color-surface-sunken",
  textPrimary: "--color-text-primary",
  textSecondary: "--color-text-secondary",
  textMuted: "--color-text-muted",
  border: "--color-border",
  radius: "--radius-md",
  radiusSm: "--radius-sm",
  radiusMd: "--radius-md",
  radiusLg: "--radius-lg",
  radiusXl: "--radius-xl",
  font: "--font-body",
  fontHeading: "--font-heading",
  fontBody: "--font-body",
  fontMono: "--font-mono",
};

let activeConfig = null;
let activeSlug = "sample";
let dynamicManifestUrl = null;

function isPlainObject(val) {
  return Boolean(val) && typeof val === "object" && !Array.isArray(val);
}

function deepMerge(base, override) {
  if (!isPlainObject(base)) return override !== undefined ? override : base;
  const result = { ...base };
  if (!isPlainObject(override)) return result;

  for (const [key, val] of Object.entries(override)) {
    if (val === undefined) continue;
    if (isPlainObject(val) && isPlainObject(base[key])) {
      result[key] = deepMerge(base[key], val);
    } else {
      result[key] = val;
    }
  }
  return result;
}

function getRequestedSlug() {
  const params = new URLSearchParams(window.location.search);
  const queryTenant = params.get("tenant");
  if (queryTenant && queryTenant.trim()) {
    return { slug: queryTenant.trim(), source: "query" };
  }
  return { slug: String(ACTIVE_TENANT || "sample").trim(), source: "active.js" };
}

/**
 * Load the active tenant configuration, apply theme & head metadata, and return it.
 */
export async function loadTenantConfig() {
  const { slug: requested, source } = getRequestedSlug();
  let loadedModule = null;
  let resolvedSlug = "sample";

  if (requested === "sample") {
    loadedModule = sampleConfig;
    resolvedSlug = "sample";
  } else if (!SLUG_PATTERN.test(requested) || requested.startsWith("_")) {
    console.warn(
      `[config-loader] Invalid tenant slug "${requested}" (from ${source}). Falling back to "sample".`
    );
    loadedModule = sampleConfig;
  } else {
    try {
      const cacheTag = "20261207a";
      const mod = await import(`../config/tenants/${requested}.js?v=${cacheTag}`);
      loadedModule = mod.default || mod.tenantConfig || mod;
      resolvedSlug = requested;
    } catch (err) {
      console.warn(
        `[config-loader] Unknown or unreadable tenant "${requested}" (from ${source}). Falling back to "sample".`,
        err
      );
      loadedModule = sampleConfig;
      resolvedSlug = "sample";
    }
  }

  // Merge with sample defaults for structural resilience while preserving tenant arrays & empty objects
  activeConfig = deepMerge(sampleConfig, loadedModule);
  activeConfig._slug = resolvedSlug;
  activeSlug = resolvedSlug;

  // Preserve explicitly empty theme override or custom portal arrays from tenant
  if (loadedModule && isPlainObject(loadedModule.theme)) {
    activeConfig.theme = { ...loadedModule.theme };
  }
  if (loadedModule?.portals) {
    if (Array.isArray(loadedModule.portals.studentActivities)) {
      activeConfig.portals.studentActivities = loadedModule.portals.studentActivities;
    }
    if (Array.isArray(loadedModule.portals.educatorCpd)) {
      activeConfig.portals.educatorCpd = loadedModule.portals.educatorCpd;
    }
  }
  if (loadedModule?.loginSteps) {
    if (Array.isArray(loadedModule.loginSteps.student)) {
      activeConfig.loginSteps.student = loadedModule.loginSteps.student;
    }
    if (Array.isArray(loadedModule.loginSteps.educator)) {
      activeConfig.loginSteps.educator = loadedModule.loginSteps.educator;
    }
  }

  applyTheme(activeConfig);
  applyDocumentMeta(activeConfig);
  applyDynamicManifest(activeConfig);
  injectAnalytics(activeConfig);

  return activeConfig;
}

export function getConfig() {
  return activeConfig || sampleConfig;
}

export function getActiveSlug() {
  return activeSlug;
}

/**
 * Simple i18n lookup reading tenant.i18n.strings[locale][key].
 */
export function t(key, fallback = "") {
  const cfg = getConfig();
  const locale = cfg.i18n?.defaultLocale || "en";
  const dict = cfg.i18n?.strings?.[locale] || cfg.i18n?.strings?.en || {};
  return dict[key] ?? fallback ?? key;
}

/**
 * Apply optional tenant theme overrides as CSS custom properties on :root.
 */
function applyTheme(config) {
  const root = document.documentElement;
  const theme = config.theme || {};

  // Optional tenant-specific Google Fonts stylesheet
  if (theme.googleFontsUrl) {
    let fontLink = document.getElementById("tenant-google-fonts");
    if (!fontLink) {
      fontLink = document.createElement("link");
      fontLink.id = "tenant-google-fonts";
      fontLink.rel = "stylesheet";
      document.head.appendChild(fontLink);
    }
    fontLink.href = String(theme.googleFontsUrl);
  }

  for (const [key, value] of Object.entries(theme)) {
    if (value === null || value === undefined || value === "") continue;
    if (key === "themeColor" || key === "googleFontsUrl") continue;

    const cssVar = key.startsWith("--") ? key : THEME_TOKEN_MAP[key];
    if (cssVar) {
      root.style.setProperty(cssVar, String(value));
    }
  }

  // If tenant overrides primary without explicitly overriding hover/deep, keep hover coherent
  if (theme.primary && !theme.primaryHover && !theme["--color-primary-hover"]) {
    root.style.setProperty("--color-primary-hover", String(theme.primary));
  }
  if (theme.primary && !theme.primaryDeep && !theme["--color-primary-deep"]) {
    root.style.setProperty("--color-primary-deep", String(theme.primary));
  }
  if (theme.accent && !theme.accentHover && !theme["--color-accent-hover"]) {
    root.style.setProperty("--color-accent-hover", String(theme.accent));
  }

  // Navbar display flags
  root.dataset.hideDesktopNav = config.brand?.showDesktopNav === false ? "true" : "false";
  root.dataset.hideHeaderLogo = config.brand?.showHeaderLogo === false ? "true" : "false";

  // Ambient backdrop image from tenant brand
  if (config.brand?.bgImage === "") {
    root.style.setProperty("--site-bg-image", "none");
  } else if (config.brand?.bgImage) {
    const resolved = new URL(config.brand.bgImage, window.location.href).href;
    root.style.setProperty("--site-bg-image", `url("${resolved}")`);
  }
}

function setMeta(selector, attrName, attrValue, content) {
  if (!content) return;
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

/**
 * Sync favicon, Open Graph, Twitter Card, and PWA meta tags from brand config.
 */
function applyDocumentMeta(config) {
  const brand = config.brand || {};
  const themeColor = config.theme?.themeColor || config.theme?.surface || "#ffffff";
  const appName = brand.appName || "Adobe Express for Education";
  const shortName = brand.shortName || appName;
  const tagline = brand.tagline || "";
  const ogImageUrl = brand.ogImage ? new URL(brand.ogImage, window.location.href).href : "";

  document.title = appName;

  setMeta('meta[name="description"]', "name", "description", tagline);
  setMeta('meta[name="application-name"]', "name", "application-name", appName);
  setMeta('meta[name="apple-mobile-web-app-title"]', "name", "apple-mobile-web-app-title", shortName);
  setMeta('meta[name="theme-color"]', "name", "theme-color", themeColor);

  setMeta('meta[property="og:title"]', "property", "og:title", appName);
  setMeta('meta[property="og:site_name"]', "property", "og:site_name", appName);
  setMeta('meta[property="og:description"]', "property", "og:description", tagline);
  if (ogImageUrl) {
    setMeta('meta[property="og:image"]', "property", "og:image", ogImageUrl);
    setMeta('meta[name="twitter:image"]', "name", "twitter:image", ogImageUrl);
  }
  setMeta('meta[name="twitter:title"]', "name", "twitter:title", appName);
  setMeta('meta[name="twitter:description"]', "name", "twitter:description", tagline);

  if (brand.favicon) {
    const faviconUrl = new URL(brand.favicon, window.location.href).href;
    const favLink = document.getElementById("favicon-link");
    if (favLink) {
      favLink.href = faviconUrl;
      favLink.type = brand.favicon.endsWith(".svg") ? "image/svg+xml" : "image/png";
    }
    const appleLink = document.getElementById("apple-touch-icon-link");
    if (appleLink) appleLink.href = faviconUrl;
  }

  const skipLink = document.getElementById("skip-link");
  if (skipLink) {
    skipLink.textContent = t("skipToMain", "Skip to main content");
  }
}

/**
 * Generate a tenant-specific web app manifest Blob URL at runtime so PWA installs
 * inherit the active tenant's name, short_name, theme colour, and icons.
 */
function applyDynamicManifest(config) {
  const brand = config.brand || {};
  const manifestLink = document.getElementById("manifest-link");
  if (!manifestLink) return;

  const baseHref = new URL("./", window.location.href).href;
  const iconHref = brand.favicon
    ? new URL(brand.favicon, baseHref).href
    : new URL("assets/tenants/chinmaya-vidyalaya/favicon.svg", baseHref).href;
  const isSvg = iconHref.toLowerCase().endsWith(".svg");
  const startRoute = getFirstEnabledRoute(config);

  const manifestData = {
    name: brand.appName || "Adobe Express for Education",
    short_name: brand.shortName || brand.appName || "Adobe Express",
    description: brand.tagline || "",
    start_url: `${baseHref}${window.location.search}#${startRoute}`,
    scope: baseHref,
    display: "standalone",
    orientation: "portrait-primary",
    theme_color: config.theme?.themeColor || config.theme?.surface || "#ffffff",
    background_color: config.theme?.bgMain || "#f8fafc",
    icons: [
      {
        src: iconHref,
        sizes: isSvg ? "any" : "192x192",
        type: isSvg ? "image/svg+xml" : "image/png",
        purpose: "any maskable",
      },
    ],
  };

  if (dynamicManifestUrl) {
    URL.revokeObjectURL(dynamicManifestUrl);
  }
  const blob = new Blob([JSON.stringify(manifestData, null, 2)], {
    type: "application/manifest+json",
  });
  dynamicManifestUrl = URL.createObjectURL(blob);
  manifestLink.href = dynamicManifestUrl;
}

/**
 * Inject GA4 snippet at runtime only when analytics.ga4MeasurementId is configured.
 */
function injectAnalytics(config) {
  const id = String(config.analytics?.ga4MeasurementId || "").trim();
  if (!id || !/^G-[A-Z0-9]+$/i.test(id)) return;
  if (document.querySelector(`script[data-ga4-id="${id}"]`)) return;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  script.dataset.ga4Id = id;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;
  window.gtag("js", new Date());
  window.gtag("config", id, { send_page_view: true });
}

/* --------------------------------------------------------------------------
   Section & Route Enablement Helpers
   -------------------------------------------------------------------------- */

export function getEnabledNavItems(config, sectionKey) {
  const sec = config.sections?.[sectionKey];
  if (!sec || !sec.enabled) return [];

  const nav = sec.nav || {};
  const orderedKeys =
    sectionKey === "student" ? ["login", "activities", "app"] : ["login", "cpd", "app"];

  const routeMap = {
    student: {
      login: { path: "/student/login", icon: "login" },
      activities: { path: "/student/activities", icon: "sparkles" },
      app: { path: "/student/app", icon: "smartphone" },
    },
    educator: {
      login: { path: "/educator/login", icon: "login" },
      cpd: { path: "/educator/cpd", icon: "presentation" },
      app: { path: "/educator/app", icon: "smartphone" },
    },
  };

  return orderedKeys
    .filter((key) => nav[key]?.enabled)
    .map((key) => ({
      key,
      path: routeMap[sectionKey][key].path,
      icon: routeMap[sectionKey][key].icon,
      label: nav[key].label || key,
      shortLabel: nav[key].shortLabel || nav[key].label || key,
    }));
}

export function getEnabledSections(config) {
  const list = [];
  if (config.sections?.student?.enabled) {
    list.push({
      key: "student",
      label: config.sections.student.label || "Student",
      homePath: "/student",
      icon: "users",
    });
  }
  if (config.sections?.educator?.enabled) {
    list.push({
      key: "educator",
      label: config.sections.educator.label || "Educator",
      homePath: "/educator",
      icon: "presentation",
    });
  }
  return list;
}

export function getFirstEnabledRoute(config) {
  if (config.sections?.student?.enabled) return "/student";
  if (config.sections?.educator?.enabled) return "/educator";
  return "/student";
}

export function isRouteEnabled(config, path) {
  const clean = String(path || "").replace(/\/+$/, "") || "/";
  if (clean === "/student") return Boolean(config.sections?.student?.enabled);
  if (clean === "/educator") return Boolean(config.sections?.educator?.enabled);

  const map = {
    "/student/login": ["student", "login"],
    "/student/activities": ["student", "activities"],
    "/student/app": ["student", "app"],
    "/educator/login": ["educator", "login"],
    "/educator/cpd": ["educator", "cpd"],
    "/educator/app": ["educator", "app"],
  };

  const entry = map[clean];
  if (!entry) return false;
  const [sectionKey, navKey] = entry;
  return Boolean(config.sections?.[sectionKey]?.enabled && config.sections?.[sectionKey]?.nav?.[navKey]?.enabled);
}
