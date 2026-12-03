/**
 * Toast Component
 * Accessible bottom-center dark pill notifications matching the reference style.
 */
import { el } from "../utils/dom.js";
import { icon } from "../utils/icons.js";

export function showToast(message, { type = "success", duration = 2600 } = {}) {
  const region = document.getElementById("toast-region");
  if (!region) return;

  const iconName = type === "error" ? "alertCircle" : "checkCircle";
  const toast = el("div", { className: `toast toast-${type}`, role: "status" }, [
    el("span", { className: "toast-icon" }, [icon(iconName, 17)]),
    el("span", { text: message }),
  ]);

  region.appendChild(toast);

  const leaveTimer = setTimeout(() => {
    toast.classList.add("is-leaving");
    setTimeout(() => toast.remove(), 220);
  }, duration);

  toast.addEventListener("click", () => {
    clearTimeout(leaveTimer);
    toast.classList.add("is-leaving");
    setTimeout(() => toast.remove(), 180);
  });
}
