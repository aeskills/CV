/**
 * Friendly 404 View (Unknown Hash Routes)
 * Matches the reference 404 layout with compass icon and red pill "Go home" CTA.
 */
import { el } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { getFirstEnabledRoute, t } from "../config-loader.js";

export function renderNotFound(config) {
  const homePath = getFirstEnabledRoute(config);

  const node = el("section", { className: "not-found-view", "aria-labelledby": "not-found-title" }, [
    el("div", { className: "not-found-icon", "aria-hidden": "true" }, [icon("compass", 36)]),
    el("h1", {
      id: "not-found-title",
      className: "not-found-title",
      text: t("pageNotFoundTitle", "Page not found"),
    }),
    el("p", {
      className: "not-found-desc",
      text: t(
        "pageNotFoundDesc",
        "We couldn't find that page. It may have moved, or the link may be incomplete."
      ),
    }),
    el(
      "a",
      {
        className: "btn btn-primary btn-pill btn-lg",
        href: `#${homePath}`,
      },
      [icon("home", 18), t("goHome", "Go home")]
    ),
  ]);

  return { node };
}
