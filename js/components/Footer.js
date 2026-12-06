/**
 * Footer Component
 * Minimal clean footer driven strictly by tenant.brand fields.
 */
import { el, clear } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { renderBrandLogo, renderBrandName } from "../utils/brand.js";

export function renderFooter(config) {
  const root = document.getElementById("footer-root");
  if (!root) return;
  clear(root);

  const brand = config.brand || {};
  const supportItems = [];

  if (brand.supportEmail) {
    supportItems.push(
      el(
        "a",
        {
          className: "footer-support-link",
          href: `mailto:${brand.supportEmail}`,
        },
        [icon("mail", 15), brand.supportEmail]
      )
    );
  }

  if (brand.supportPhone) {
    const tel = String(brand.supportPhone).replace(/[^\d+]/g, "");
    supportItems.push(
      el(
        "a",
        {
          className: "footer-support-link",
          href: `tel:${tel}`,
        },
        [icon("phone", 15), brand.supportPhone]
      )
    );
  }

  // Single-line minimal brand-only footer mode
  if (brand.footerMinimalTitleOnly) {
    const footer = el("footer", { className: "minimal-footer minimal-footer-compact" }, [
      el("div", { className: "minimal-footer-content" }, [
        el("div", { className: "minimal-footer-brand" }, [
          renderBrandName(brand.appName, "footer-brand-name"),
        ]),
      ]),
    ]);
    root.appendChild(footer);
    return;
  }

  const showFooterLogo =
    brand.showFooterLogo !== false && brand.showHeaderLogo !== false && Boolean(brand.logo);

  const footer = el("footer", { className: "minimal-footer" }, [
    el("div", { className: "minimal-footer-content" }, [
      el("div", { className: "minimal-footer-brand" }, [
        showFooterLogo ? renderBrandLogo(brand, "brand-logo") : null,
        renderBrandName(brand.appName, "footer-brand-name"),
      ]),
      brand.tagline ? el("p", { className: "footer-note", text: brand.tagline }) : null,
      supportItems.length ? el("div", { className: "footer-support-row" }, supportItems) : null,
      brand.footerText
        ? el("p", { className: "footer-bottom-text", text: brand.footerText })
        : null,
    ]),
  ]);

  root.appendChild(footer);
}
