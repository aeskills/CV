/**
 * Skeleton Loader Component
 * Reusable pulse-animated placeholders for async lookup states.
 */
import { el } from "../utils/dom.js";

export function createSkeletonRows(count = 3, ariaLabel = "Loading...") {
  const rows = [];
  for (let i = 0; i < count; i += 1) {
    rows.push(el("div", { className: "skeleton skeleton-row" }));
  }
  return el(
    "div",
    { className: "skeleton-group", role: "status", "aria-label": ariaLabel },
    rows
  );
}

export function createSkeletonLines(count = 3, ariaLabel = "Loading...") {
  const lines = [];
  for (let i = 0; i < count; i += 1) {
    const line = el("div", { className: "skeleton skeleton-line" });
    if (i === count - 1) line.style.width = "68%";
    lines.push(line);
  }
  return el(
    "div",
    { className: "skeleton-group", role: "status", "aria-label": ariaLabel },
    lines
  );
}

export function createSkeletonGrid(count = 3, ariaLabel = "Loading...") {
  const cards = [];
  for (let i = 0; i < count; i += 1) {
    const item = el("div", { className: "skeleton skeleton-row" });
    item.style.height = "64px";
    cards.push(item);
  }
  return el(
    "div",
    { className: "class-grid", role: "status", "aria-label": ariaLabel },
    cards
  );
}
