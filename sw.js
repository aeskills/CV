/* ==========================================================================
   Service Worker — App Shell Cache Only
   IMPORTANT: Never caches credential lookups, Apps Script endpoints, or
   any data/mock/credentials.json response.
   ========================================================================== */

const CACHE_NAME = "ae-edu-shell-v14";

const APP_SHELL_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/theme.css",
  "./css/components.css",
  "./css/app.css",
  "./config/active.js",
  "./js/main.js",
  "./js/router.js",
  "./js/config-loader.js",
  "./js/utils/dom.js",
  "./js/utils/icons.js",
  "./js/utils/brand.js",
  "./js/utils/clipboard.js",
  "./js/utils/certificateGenerator.js",
  "./js/services/submissionService.js",
  "./js/components/Navbar.js",
  "./js/components/Footer.js",
  "./js/components/Modal.js",
  "./js/components/VideoPlayer.js",
  "./js/components/ContentCard.js",
  "./js/components/AppDownload.js",
  "./js/components/SearchableSelect.js",
  "./js/components/Toast.js",
  "./js/components/Skeleton.js",
  "./js/components/UnderConstruction.js",
  "./js/components/YoutubePromoModal.js",
  "./js/services/credentialsService.js",
  "./js/services/adapters/mockAdapter.js",
  "./js/services/adapters/sheetsAdapter.js",
  "./js/views/studentHome.js",
  "./js/views/studentLogin.js",
  "./js/views/studentActivities.js",
  "./js/views/appDownload.js",
  "./js/views/educatorHome.js",
  "./js/views/educatorLogin.js",
  "./js/views/educatorCpd.js",
  "./js/views/notFound.js",
  "./assets/shared/ambient-bg.svg",
  "./assets/shared/qr-android.png",
  "./assets/shared/qr-ios.png"
];

/**
 * Determine whether a request must bypass all caching (credentials / API / external).
 */
function isNeverCacheRequest(url) {
  const href = url.href.toLowerCase();
  const pathname = url.pathname.toLowerCase();

  // Never cache credentials files, mock data, Excel files, or dynamic API calls
  if (
    pathname.includes("credentials") ||
    pathname.includes("/getcredentials/data/") ||
    pathname.endsWith(".xlsx") ||
    pathname.includes("/data/mock/") ||
    url.searchParams.has("action") ||
    href.includes("script.google.com") ||
    href.includes("script.googleusercontent.com") ||
    href.includes("sheets.googleapis.com") ||
    href.includes("googletagmanager.com") ||
    href.includes("google-analytics.com")
  ) {
    return true;
  }

  return false;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Only handle GET requests
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never intercept cross-origin requests or credential/data requests
  if (url.origin !== self.location.origin || isNeverCacheRequest(url)) {
    return;
  }

  // Network-first (bypassing HTTP cache) for tenant configs so config updates appear immediately
  if (url.pathname.includes("/config/")) {
    event.respondWith(
      fetch(request, { cache: "no-cache" })
        .then((response) => response)
        .catch(() => caches.match(request))
    );
    return;
  }

  // Network-first for app shell so fresh edits appear immediately; fallback to cache offline
  event.respondWith(
    fetch(request, { cache: "no-cache" })
      .then((response) => {
        if (response && response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
