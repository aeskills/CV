/**
 * Brand rendering helpers:
 * - Highlights " X " in the primary brand colour (.brand-x)
 * - Splits cleanly into 2 lines (.brand-line1 / .brand-line2) on narrow viewports
 * - Renders tenant logo image with graceful monogram fallback
 */
import { el } from "./dom.js";

/**
 * Create a brand title element matching the reference's red "X" styling
 * and two-line mobile wrapping ("<Region> X Adobe Express" / "for Education").
 */
export function renderBrandName(appName, className = "brand-name") {
  const raw = String(appName || "Education Portal");
  const container = el("span", { className });

  // Split around " for Education" (or last two words if long) for graceful <=480px wrapping
  const forIdx = raw.toLowerCase().indexOf(" for ");
  const line1Text = forIdx > 0 ? raw.slice(0, forIdx) : raw;
  const line2Text = forIdx > 0 ? raw.slice(forIdx + 1) : "";

  const line1 = el("span", { className: "brand-line1" });
  appendWithBrandX(line1, line1Text);
  container.appendChild(line1);

  if (line2Text) {
    container.appendChild(document.createTextNode(" "));
    const line2 = el("span", { className: "brand-line2", text: line2Text });
    container.appendChild(line2);
  }

  return container;
}

function appendWithBrandX(parent, text) {
  const parts = text.split(/(\s+X\s+)/i);
  if (parts.length === 1) {
    parent.appendChild(document.createTextNode(text));
    return;
  }
  parts.forEach((part) => {
    if (/^\s+X\s+$/i.test(part)) {
      parent.appendChild(document.createTextNode(" "));
      parent.appendChild(el("span", { className: "brand-x", text: "X" }));
      parent.appendChild(document.createTextNode(" "));
    } else if (part) {
      parent.appendChild(document.createTextNode(part));
    }
  });
}

/**
 * Create the tenant logo box with automatic fallback monogram if the image fails.
 */
export function renderBrandLogo(brand = {}, sizeClass = "brand-logo") {
  const wrap = el("span", { className: sizeClass, "aria-hidden": "true" });
  const initials = getInitials(brand.regionName || brand.shortName || brand.appName || "AE");

  if (!brand.logo) {
    wrap.classList.add("is-fallback");
    wrap.textContent = initials;
    return wrap;
  }

  const img = el("img", {
    src: brand.logo,
    alt: "",
    loading: "eager",
    decoding: "async",
  });

  img.addEventListener("error", () => {
    wrap.innerHTML = "";
    wrap.classList.add("is-fallback");
    wrap.textContent = initials;
  });

  wrap.appendChild(img);
  return wrap;
}

function getInitials(name) {
  const words = String(name)
    .trim()
    .split(/\s+/)
    .filter((w) => w.toUpperCase() !== "X");
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return String(name).slice(0, 2).toUpperCase() || "AE";
}
