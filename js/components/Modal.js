/**
 * Accessible Modal Component
 * Features:
 *   - Focus trap (Tab / Shift+Tab cycling)
 *   - Escape key dismissal
 *   - Backdrop click dismissal
 *   - Scroll lock with scrollbar-width layout-shift compensation
 *   - Sets #app-shell inert while open
 *   - Smooth scale-up / scale-down animation matching the reference
 *   - Restores focus to the triggering element on close
 */
import { el } from "../utils/dom.js";
import { t } from "../config-loader.js";

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(",");

let activeModalClose = null;
let scrollLockCount = 0;

export function lockScroll() {
  scrollLockCount += 1;
  if (scrollLockCount === 1) {
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty("--scrollbar-comp", `${Math.max(0, scrollbarWidth)}px`);
    document.documentElement.classList.add("is-scroll-locked");
    const shell = document.getElementById("app-shell");
    if (shell) shell.inert = true;
  }
}

export function unlockScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.documentElement.classList.remove("is-scroll-locked");
    document.documentElement.style.removeProperty("--scrollbar-comp");
    const shell = document.getElementById("app-shell");
    if (shell) shell.inert = false;
  }
}

export function closeActiveModal() {
  if (typeof activeModalClose === "function") {
    activeModalClose();
  }
}

/**
 * Open a modal dialog.
 * @param {object} options
 * @param {string} options.title
 * @param {string} [options.badge]
 * @param {Node|string} options.body
 * @param {"sm"|"md"|"lg"} [options.size="md"]
 * @param {string} [options.className=""]
 * @param {Function} [options.onClose]
 * @returns {{ close: Function, overlay: HTMLElement, dialog: HTMLElement }}
 */
export function openModal({
  title = "",
  badge = "",
  body = null,
  size = "md",
  className = "",
  onClose = null,
} = {}) {
  // Close any already-open modal cleanly
  if (activeModalClose) {
    activeModalClose({ immediate: true });
  }

  const overlayRoot = document.getElementById("overlay-root") || document.body;
  const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const titleId = `modal-title-${Date.now()}`;
  let isClosed = false;

  const sizeClass = size === "sm" ? "modal-sm" : size === "lg" ? "modal-lg" : "";

  const closeBtn = el("button", {
    type: "button",
    className: "modal-close-btn",
    "aria-label": t("close", "Close"),
    text: "×",
    onClick: () => close(),
  });

  const headerChildren = [];
  if (badge) {
    headerChildren.push(el("span", { className: "modal-badge", text: badge }));
  }
  if (title) {
    headerChildren.push(el("h2", { id: titleId, className: "modal-title", text: title }));
  }

  const bodyEl = el("div", { className: "modal-body" });
  if (body instanceof Node) {
    bodyEl.appendChild(body);
  } else if (typeof body === "string") {
    bodyEl.textContent = body;
  }

  const dialog = el(
    "div",
    {
      className: `modal-content ${sizeClass} ${className}`.trim(),
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": title ? titleId : undefined,
      tabindex: "-1",
    },
    [
      closeBtn,
      headerChildren.length ? el("div", { className: "modal-header" }, headerChildren) : null,
      bodyEl,
    ]
  );

  const overlay = el("div", { className: "modal-overlay" }, [dialog]);

  function getFocusable() {
    return Array.from(dialog.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (node) => node.offsetParent !== null || node === document.activeElement
    );
  }

  function onKeyDown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === "Tab") {
      const focusable = getFocusable();
      if (!focusable.length) {
        e.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || document.activeElement === dialog) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });

  function close({ immediate = false } = {}) {
    if (isClosed) return;
    isClosed = true;
    document.removeEventListener("keydown", onKeyDown);
    if (activeModalClose === close) activeModalClose = null;

    const finish = () => {
      overlay.remove();
      unlockScroll();
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
      if (typeof onClose === "function") onClose();
    };

    if (immediate) {
      finish();
      return;
    }

    overlay.classList.add("is-closing");
    setTimeout(finish, 240);
  }

  activeModalClose = close;
  lockScroll();
  overlayRoot.appendChild(overlay);
  document.addEventListener("keydown", onKeyDown);

  // Move focus into the dialog on next frame
  requestAnimationFrame(() => {
    const focusable = getFocusable();
    if (focusable.length) {
      focusable[0].focus();
    } else {
      dialog.focus();
    }
  });

  return { close, overlay, dialog };
}
