/**
 * Educator CPD / Teacher Training View (#/educator/cpd)
 * Renders header, ContentCard grid from tenant.portals.educatorCpd, and optional CPD video player.
 */
import { el } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { renderContentCard } from "../components/ContentCard.js";
import { renderVideoPlayer } from "../components/VideoPlayer.js";

export function renderEducatorCpd(config) {
  const copy = config.educator?.cpd || {};
  const cards = Array.isArray(config.portals?.educatorCpd) ? config.portals.educatorCpd : [];

  const header = el("header", { className: "page-header" }, [
    el("span", { className: "hero-badge" }, [
      icon("presentation", 15),
      copy.badge || "Professional Development",
    ]),
    el("h1", { className: "page-title", text: copy.heading || "Teacher Training / CPD" }),
    copy.lead ? el("p", { className: "page-lead", text: copy.lead }) : null,
  ]);

  let cardsSection;
  if (!cards.length) {
    cardsSection = el("section", { className: "section-card" }, [
      el("div", { className: "empty-state" }, [
        el("p", { className: "empty-state-title", text: "Training portals coming soon" }),
        el("p", {
          className: "empty-state-desc",
          text: copy.emptyMessage || "Add educator CPD portal cards in your tenant config to display them here.",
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

    cardsSection = el(
      "section",
      { className: `section-block ${gridClass}`, "aria-label": "Teacher training portals" },
      cards.map((card) => renderContentCard(card))
    );
  }

  const cpdVideo = config.videos?.educatorCpd;
  const videoSection =
    cpdVideo !== undefined && cpdVideo !== null
      ? el("section", { className: "video-tutorial-card" }, [
          el("div", { className: "section-heading-center" }, [
            el("h2", { className: "section-title", text: copy.videoHeading || "CPD Walkthrough" }),
            copy.videoSubtitle ? el("p", { className: "section-desc", text: copy.videoSubtitle }) : null,
          ]),
          el("div", { className: "video-tutorial-inner" }, [
            renderVideoPlayer(cpdVideo, {
              showHeader: true,
              fallbackTitle: "Teacher Training Video Coming Soon",
              fallbackSubtitle: "A walkthrough of the CPD certification flow will appear here once added.",
            }),
          ]),
        ])
      : null;

  return {
    node: el("div", {}, [header, cardsSection, videoSection]),
  };
}
