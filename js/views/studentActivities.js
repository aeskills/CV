/**
 * Student Activities View (#/student/activities)
 * Renders any number of ContentCard portals configured in tenant.portals.studentActivities.
 */
import { el } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { renderContentCard } from "../components/ContentCard.js";

export function renderStudentActivities(config) {
  const copy = config.student?.activities || {};
  const cards = Array.isArray(config.portals?.studentActivities)
    ? config.portals.studentActivities
    : [];

  const header = el("header", { className: "page-header" }, [
    el("span", { className: "hero-badge" }, [icon("sparkles", 15), copy.badge || "Creative Projects"]),
    el("h1", { className: "page-title", text: copy.heading || "Student Activities" }),
    copy.lead ? el("p", { className: "page-lead", text: copy.lead }) : null,
  ]);

  let content;
  if (!cards.length) {
    content = el("section", { className: "section-card" }, [
      el("div", { className: "empty-state" }, [
        el("p", { className: "empty-state-title", text: "Activities coming soon" }),
        el("p", {
          className: "empty-state-desc",
          text: copy.emptyMessage || "Add activity portal cards in your tenant config to display them here.",
        }),
      ]),
    ]);
  } else {
    const gridClass =
      cards.length === 1
        ? "cards-grid-1"
        : cards.length === 2
        ? "cards-grid-2"
        : "cards-grid-3";

    content = el(
      "section",
      { className: `section-block ${gridClass}`, "aria-label": "Student activity portals" },
      cards.map((card) => renderContentCard(card))
    );
  }

  return {
    node: el("div", {}, [header, content]),
  };
}
