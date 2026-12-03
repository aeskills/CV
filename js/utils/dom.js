/**
 * Lightweight DOM & utility helpers — zero external dependencies.
 */

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Create a DOM element with attributes, classes, event listeners, and children.
 */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === null || value === undefined || value === false) continue;

    if (key === "className") {
      node.className = value;
    } else if (key === "text") {
      node.textContent = String(value);
    } else if (key === "html") {
      node.innerHTML = String(value);
    } else if (key === "dataset" && typeof value === "object") {
      for (const [dKey, dVal] of Object.entries(value)) {
        if (dVal !== undefined && dVal !== null) node.dataset[dKey] = String(dVal);
      }
    } else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) {
      node.setAttribute(key, "");
    } else {
      node.setAttribute(key, String(value));
    }
  }

  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === "string" || typeof child === "number") {
      node.appendChild(document.createTextNode(String(child)));
    } else if (child instanceof Node) {
      node.appendChild(child);
    }
  }

  return node;
}

export function clear(node) {
  if (!node) return;
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function debounce(fn, waitMs = 220) {
  let timer = null;
  function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), waitMs);
  }
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

/**
 * Validate external/relative URLs to prevent javascript: or data: injection.
 */
export function sanitizeUrl(url, fallback = "#") {
  if (!url || typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("#") || trimmed.startsWith("./") || trimmed.startsWith("../") || trimmed.startsWith("/")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed, window.location.href);
    if (parsed.protocol === "http:" || parsed.protocol === "https:" || parsed.protocol === "mailto:" || parsed.protocol === "tel:") {
      return trimmed;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

/**
 * Highlight matched substrings safely using <mark> without innerHTML injection.
 */
export function buildHighlightedText(text, query) {
  const frag = document.createDocumentFragment();
  const str = String(text ?? "");
  const q = String(query ?? "").trim();

  if (!q) {
    frag.appendChild(document.createTextNode(str));
    return frag;
  }

  const lowerStr = str.toLowerCase();
  const lowerQ = q.toLowerCase();
  let cursor = 0;

  while (cursor < str.length) {
    const matchIdx = lowerStr.indexOf(lowerQ, cursor);
    if (matchIdx === -1) {
      frag.appendChild(document.createTextNode(str.slice(cursor)));
      break;
    }
    if (matchIdx > cursor) {
      frag.appendChild(document.createTextNode(str.slice(cursor, matchIdx)));
    }
    const mark = document.createElement("mark");
    mark.textContent = str.slice(matchIdx, matchIdx + q.length);
    frag.appendChild(mark);
    cursor = matchIdx + q.length;
  }

  return frag;
}
