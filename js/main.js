/**
 * Application Entry Point
 * 1. Loads the active tenant config (supports ?tenant=<slug> preview override)
 * 2. Mounts persistent chrome (Footer) and starts the hash Router (which syncs Navbar & Views)
 * 3. Registers the app-shell Service Worker (which never caches credential responses)
 */
import { loadTenantConfig } from "./config-loader.js";
import { renderFooter } from "./components/Footer.js";
import { mountUnderConstruction } from "./components/UnderConstruction.js";
import { mountYoutubePromo } from "./components/YoutubePromoModal.js";
import { createRouter } from "./router.js";

async function bootstrap() {
  try {
    const config = await loadTenantConfig();
    renderFooter(config);
    const router = createRouter(config);
    router.start();
    mountUnderConstruction(config);
    mountYoutubePromo(config);
    registerServiceWorker();
  } catch (err) {
    console.error("[main] Failed to bootstrap application:", err);
    const viewRoot = document.getElementById("view-root");
    if (viewRoot) {
      viewRoot.innerHTML = `
        <section class="not-found-view">
          <h1 class="not-found-title">Unable to load portal</h1>
          <p class="not-found-desc">Please refresh the page or check your tenant configuration.</p>
        </section>
      `;
    }
  }
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (window.location.protocol === "file:") return;

  const isLocalDev =
    window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";

  // Disable & clean up Service Worker caches on localhost so edits appear immediately
  if (isLocalDev) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((reg) => reg.unregister());
    });
    if ("caches" in window) {
      caches.keys().then((keys) => keys.forEach((k) => caches.delete(k)));
    }
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch((err) => {
      console.warn("[sw] Registration skipped:", err?.message || err);
    });
  });
}

bootstrap();
