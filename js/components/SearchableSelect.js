/**
 * SearchableSelect Component (Accessible ARIA Combobox + Listbox)
 * Supports:
 *   - Async debounced search with AbortController cancellation
 *   - Keyboard navigation (ArrowDown, ArrowUp, Enter, Escape, Home, End)
 *   - Highlighted matched substrings via <mark>
 *   - Loading skeletons, empty state, error state, and clear button
 */
import { el, debounce, buildHighlightedText } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { createSkeletonRows } from "./Skeleton.js";

let uidCounter = 0;

export function createSearchableSelect({
  id = "",
  label = "",
  placeholder = "Search...",
  hint = "",
  emptyMessage = "No matches found. Try a different keyword.",
  footerNote = "",
  debounceMs = 220,
  fetchOptions,
  getOptionId = (item) => item.id,
  getOptionLabel = (item) => item.name,
  getOptionMeta = (item) => item.meta || "",
  onSelect,
  onClear,
} = {}) {
  uidCounter += 1;
  const inputId = id || `ss-input-${uidCounter}`;
  const listboxId = `${inputId}-listbox`;

  let isOpen = false;
  let options = [];
  let activeIndex = -1;
  let selectedItem = null;
  let currentQuery = "";
  let abortController = null;

  const root = el("div", { className: "ss" });
  const labelEl = label
    ? el("label", { className: "field-label", for: inputId, text: label })
    : null;

  const input = el("input", {
    id: inputId,
    type: "text",
    className: "ss-input",
    role: "combobox",
    autocomplete: "off",
    spellcheck: "false",
    placeholder,
    "aria-autocomplete": "list",
    "aria-expanded": "false",
    "aria-controls": listboxId,
  });

  const clearBtn = el(
    "button",
    {
      type: "button",
      className: "ss-clear",
      "aria-label": "Clear selection",
      hidden: true,
      onClick: () => {
        selectedItem = null;
        currentQuery = "";
        input.value = "";
        clearBtn.hidden = true;
        activeIndex = -1;
        if (typeof onClear === "function") onClear();
        input.focus();
        openAndLoad("");
      },
    },
    [icon("close", 16)]
  );

  const control = el("div", { className: "ss-control" }, [
    el("span", { className: "ss-icon", "aria-hidden": "true" }, [icon("search", 18)]),
    input,
    clearBtn,
  ]);

  const popup = el("div", { className: "ss-popup", hidden: true });
  const listEl = el("ul", {
    id: listboxId,
    className: "ss-list",
    role: "listbox",
    "aria-label": label || placeholder,
  });
  const statusEl = el("div", { className: "visually-hidden", "aria-live": "polite" });

  popup.appendChild(listEl);

  const anchor = el("div", { className: "ss-anchor" }, [control, popup]);
  if (labelEl) root.appendChild(labelEl);
  root.appendChild(anchor);
  if (hint) root.appendChild(el("p", { className: "field-hint", text: hint }));
  root.appendChild(statusEl);

  function setOpen(nextOpen) {
    isOpen = nextOpen;
    popup.hidden = !nextOpen;
    root.classList.toggle("is-open", nextOpen);
    input.setAttribute("aria-expanded", String(nextOpen));
    if (!nextOpen) {
      activeIndex = -1;
      input.removeAttribute("aria-activedescendant");
    }
  }

  function renderLoading() {
    listEl.innerHTML = "";
    const li = el("li", { role: "presentation", style: "padding: 0.45rem;" }, [
      createSkeletonRows(3, "Loading options"),
    ]);
    listEl.appendChild(li);
    statusEl.textContent = "Searching...";
  }

  function renderMessage(msg, isError = false) {
    listEl.innerHTML = "";
    listEl.appendChild(
      el(
        "li",
        {
          role: "presentation",
          className: `ss-message ${isError ? "is-error" : ""}`.trim(),
        },
        [isError ? icon("alertCircle", 16) : null, msg]
      )
    );
    statusEl.textContent = msg;
  }

  function highlightActiveOption() {
    const items = listEl.querySelectorAll(".ss-option");
    items.forEach((node, idx) => {
      const isActive = idx === activeIndex;
      node.classList.toggle("is-active", isActive);
      node.setAttribute("aria-selected", String(isActive));
      if (isActive) {
        input.setAttribute("aria-activedescendant", node.id);
        node.scrollIntoView({ block: "nearest" });
      }
    });
    if (activeIndex < 0) {
      input.removeAttribute("aria-activedescendant");
    }
  }

  function selectOption(item) {
    if (!isOpen) return;
    selectedItem = item;
    const text = getOptionLabel(item);
    input.value = text;
    currentQuery = text;
    clearBtn.hidden = false;
    setOpen(false);
    if (typeof onSelect === "function") onSelect(item);
  }

  function renderOptions(items) {
    listEl.innerHTML = "";
    options = items;
    activeIndex = items.length > 0 ? 0 : -1;

    if (!items.length) {
      renderMessage(emptyMessage, false);
      return;
    }

    items.forEach((item, idx) => {
      const optId = `${listboxId}-opt-${idx}`;
      const labelText = getOptionLabel(item);
      const metaText = getOptionMeta(item);

      const labelSpan = el("span", { className: "ss-option-label" });
      labelSpan.appendChild(buildHighlightedText(labelText, currentQuery));

      const li = el(
        "li",
        {
          id: optId,
          role: "option",
          className: `ss-option ${idx === activeIndex ? "is-active" : ""}`.trim(),
          "aria-selected": String(idx === activeIndex),
          dataset: { optionId: String(getOptionId(item)) },
          tabindex: "-1",
          onMouseDown: (e) => {
            // Prevent blur before click completes
            e.preventDefault();
            selectOption(item);
          },
          onClick: (e) => {
            e.preventDefault();
            selectOption(item);
          },
          onMouseEnter: () => {
            activeIndex = idx;
            highlightActiveOption();
          },
        },
        [labelSpan, metaText ? el("span", { className: "ss-option-meta", text: metaText }) : null]
      );
      listEl.appendChild(li);
    });

    if (footerNote) {
      listEl.appendChild(el("li", { role: "presentation", className: "ss-footer", text: footerNote }));
    }

    highlightActiveOption();
    statusEl.textContent = `${items.length} result${items.length === 1 ? "" : "s"} available.`;
  }

  async function runFetch(query) {
    if (abortController) abortController.abort();
    abortController = new AbortController();
    renderLoading();

    try {
      const results = await fetchOptions(query, { signal: abortController.signal });
      renderOptions(Array.isArray(results) ? results : []);
    } catch (err) {
      if (err?.name === "AbortError") return;
      renderMessage(err?.message || "Unable to load results. Please try again.", true);
    }
  }

  const debouncedFetch = debounce((q) => runFetch(q), debounceMs);

  function openAndLoad(query) {
    currentQuery = query;
    setOpen(true);
    runFetch(query);
  }

  input.addEventListener("focus", () => {
    if (!isOpen) {
      openAndLoad(selectedItem ? "" : input.value.trim());
    }
  });

  input.addEventListener("input", () => {
    const val = input.value;
    currentQuery = val.trim();
    clearBtn.hidden = val.length === 0;
    if (selectedItem && val !== getOptionLabel(selectedItem)) {
      selectedItem = null;
      if (typeof onClear === "function") onClear();
    }
    // Abort any in-flight focus/previous query immediately to prevent stale results flashing
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
    setOpen(true);
    renderLoading();
    debouncedFetch(currentQuery);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        openAndLoad(input.value.trim());
        return;
      }
      if (options.length) {
        activeIndex = (activeIndex + 1) % options.length;
        highlightActiveOption();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        openAndLoad(input.value.trim());
        return;
      }
      if (options.length) {
        activeIndex = (activeIndex - 1 + options.length) % options.length;
        highlightActiveOption();
      }
    } else if (e.key === "Home" && isOpen && options.length) {
      e.preventDefault();
      activeIndex = 0;
      highlightActiveOption();
    } else if (e.key === "End" && isOpen && options.length) {
      e.preventDefault();
      activeIndex = options.length - 1;
      highlightActiveOption();
    } else if (e.key === "Enter" && isOpen) {
      if (activeIndex >= 0 && options[activeIndex]) {
        e.preventDefault();
        selectOption(options[activeIndex]);
      }
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      setOpen(false);
    }
  });

  function onDocumentClick(e) {
    if (isOpen && !root.contains(e.target)) {
      setOpen(false);
    }
  }
  document.addEventListener("click", onDocumentClick);

  return {
    element: root,
    input,
    getValue: () => selectedItem,
    reset() {
      selectedItem = null;
      currentQuery = "";
      input.value = "";
      clearBtn.hidden = true;
      setOpen(false);
    },
    destroy() {
      debouncedFetch.cancel();
      if (abortController) abortController.abort();
      document.removeEventListener("click", onDocumentClick);
    },
  };
}
