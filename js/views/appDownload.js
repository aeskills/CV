/**
 * Shared App Download View (#/student/app and #/educator/app)
 * Delegates to the single reusable AppDownload component with audience-specific config.
 */
import { renderAppDownload } from "../components/AppDownload.js";

export function renderAppDownloadView(config, { audience = "student" } = {}) {
  const data = config.appDownload?.[audience] || config.appDownload?.student || {};
  const video = audience === "educator" ? config.videos?.educatorApp : config.videos?.studentApp;

  return {
    node: renderAppDownload({ data, video, audience }),
  };
}
