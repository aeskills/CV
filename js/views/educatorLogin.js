/**
 * Educator Login View (#/educator/login)
 * Renders page header, 2-column VideoPlayer walkthrough + CTA card, and editable Steps to Log In list.
 */
import { el, sanitizeUrl } from "../utils/dom.js";
import { icon } from "../utils/icons.js";
import { renderVideoPlayer } from "../components/VideoPlayer.js";

export function renderEducatorLogin(config) {
  const copy = config.educator?.login || {};
  const steps = Array.isArray(config.loginSteps?.educator) ? config.loginSteps.educator : [];
  const expressUrl = sanitizeUrl(config.brand?.adobeExpressUrl, "https://new.express.adobe.com/");

  const header = el("header", { className: "page-header" }, [
    el("span", { className: "hero-badge", text: copy.badge || "For Teachers" }),
    el("h1", { className: "page-title", text: copy.heading || "Teacher Login" }),
    copy.lead ? el("p", { className: "page-lead", text: copy.lead }) : null,
  ]);

  const videoCard = el("section", { className: "feature-split-card", id: "teacher-login" }, [
    el("div", {}, [
      renderVideoPlayer(config.videos?.educatorLogin, {
        fallbackTitle: "Educator Login Tutorial Coming Soon",
        fallbackSubtitle: "Follow the numbered teacher sign-in steps below to activate your school account.",
      }),
    ]),
    el("div", { className: "feature-split-copy" }, [
      el("h2", {
        className: "feature-split-lead",
        text: copy.videoHeading || "Create your free educator account in minutes.",
      }),
      el("p", {
        className: "feature-split-body",
        text: copy.videoDescription || "",
      }),
      el("div", { className: "feature-split-actions" }, [
        el(
          "a",
          {
            className: "btn btn-primary btn-pill",
            href: expressUrl,
            target: "_blank",
            rel: "noopener noreferrer",
          },
          [copy.loginCtaLabel || "Go to Adobe Express Login", icon("externalLink", 16)]
        ),
      ]),
      copy.helpFootnote
        ? el("p", { className: "field-hint", style: "margin-top: 0.85rem;", text: copy.helpFootnote })
        : null,
    ]),
  ]);

  const stepsSection = steps.length
    ? el("section", { className: "section-card", "aria-labelledby": "educator-steps-heading" }, [
        el("h2", {
          id: "educator-steps-heading",
          className: "section-title",
          text: copy.stepsHeading || "Steps to Log In",
        }),
        copy.stepsSubtitle ? el("p", { className: "section-desc", text: copy.stepsSubtitle }) : null,
        el(
          "ol",
          { className: "steps-list" },
          steps.map((step, index) =>
            el("li", { className: "step-item" }, [
              el("span", { className: "step-num", "aria-hidden": "true", text: String(index + 1) }),
              el("div", {}, [
                el("strong", { text: step.title || `Step ${index + 1}` }),
                step.description ? el("p", { text: step.description }) : null,
              ]),
            ])
          )
        ),
      ])
    : null;

  return {
    node: el("div", {}, [header, videoCard, stepsSection]),
  };
}
