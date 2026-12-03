/**
 * Chinmaya Vidyalaya X Adobe Express for Education — Tenant Config
 *
 * Flip `underConstruction.enabled` to `false` when ready to launch the full portal!
 */
import sample from "./sample.js";

export default {
  ...sample,

  brand: {
    ...sample.brand,
    appName: "Chinmaya Vidyalaya X Adobe Express for Education",
    shortName: "Chinmaya Vidyalaya X Adobe Express",
    tagline: "Empowering Chinmaya Vidyalaya students and educators with next-gen digital creativity.",
    logo: "assets/tenants/chinmaya-vidyalaya/logo.svg",
    favicon: "assets/tenants/chinmaya-vidyalaya/favicon.svg",
    ogImage: "assets/tenants/chinmaya-vidyalaya/og-image.svg",
    regionName: "Chinmaya Vidyalaya",
    regionBadgeMeta: "EDUCATION PORTAL",
    footerText: "Chinmaya Vidyalaya in collaboration with Adobe Express for Education.",
    supportEmail: "",
    supportPhone: "",
  },

  /* --------------------------------------------------------------------------
     UNDER CONSTRUCTION LOCK SCREEN
     When `enabled: true`, the full site renders behind a frozen, non-scrollable,
     non-dismissible frosted overlay displaying the logo & notice.
     Set `enabled: false` to unlock the complete portal cleanly.
     -------------------------------------------------------------------------- */
  underConstruction: {
    enabled: true,
    badge: "Under Construction",
    heading: "Site Is Under Construction",
    description:
      "We are currently setting up the official Chinmaya Vidyalaya X Adobe Express for Education portal for students and educators.",
    statusText: "Coming Soon • Stay Tuned",
  },

  student: {
    ...sample.student,
    home: {
      ...sample.student.home,
      heading: "Chinmaya Vidyalaya X Adobe Express for Education",
      tagline: "Empowering Chinmaya Vidyalaya students with next-gen digital creativity.",
    },
  },

  educator: {
    ...sample.educator,
    home: {
      ...sample.educator.home,
      heading: "Chinmaya Vidyalaya X Adobe Express for Education",
      tagline: "Empowering Chinmaya Vidyalaya educators to bring creative learning into every classroom.",
    },
  },
};
