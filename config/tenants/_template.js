/**
 * ============================================================================
 * TENANT CONFIGURATION TEMPLATE
 * ============================================================================
 * How to create a new deployment:
 *   1. Copy this file to /config/tenants/<your-slug>.js  (lowercase, a-z 0-9 - _)
 *   2. Add your brand assets under /assets/tenants/<your-slug>/
 *   3. Fill in the fields below.
 *   4. Point /config/active.js to "<your-slug>" (or preview via ?tenant=<your-slug>).
 *
 * Every visual text string, external URL, video, QR image, thumbnail, and
 * optional theme override is driven from this file — no edits to HTML/CSS/JS needed.
 */

export default {
  /* --------------------------------------------------------------------------
     1. BRAND & METADATA
     -------------------------------------------------------------------------- */
  brand: {
    // Full portal title displayed in header, hero, footer, and <title>.
    // Including " X " automatically highlights the "X" in your primary brand colour.
    appName: "Your Region X Adobe Express for Education",

    // Compact title used for PWA home-screen icons and mobile meta tags.
    shortName: "Your Region X Adobe Express",

    // Short subtitle displayed in hero sections, mobile drawer footer, and SEO description.
    tagline: "Empowering students and educators across Your Region with next-gen digital creativity.",

    // Path to your logo image (SVG or PNG, square recommended). Leave "" for monogram fallback.
    logo: "assets/tenants/sample/logo.svg",

    // Path to favicon (SVG or PNG).
    favicon: "assets/tenants/sample/favicon.svg",

    // Path to 1200x630 Open Graph social share preview image.
    ogImage: "assets/tenants/sample/og-image.svg",

    // Optional soft full-page ambient background image/SVG (leave "" to use shared default).
    bgImage: "assets/shared/ambient-bg.svg",

    // Optional hero visual graphic shown in the right column of Home banners.
    heroVisual: "assets/tenants/sample/hero-visual.svg",

    // Short label shown on the hero badge pill (e.g., "YOUR REGION", "DISTRICT HUB").
    regionName: "Your Region",

    // Optional short descriptor next to regionName on the hero pill (e.g., "EDUCATION PORTAL").
    regionBadgeMeta: "EDUCATION PORTAL",

    // Footer copyright / attribution line.
    footerText: "Your Region Education Initiative in collaboration with Adobe Express for Education.",

    // Optional support contact links shown in the footer (leave "" to hide).
    supportEmail: "",
    supportPhone: "",

    // Primary Adobe Express sign-in destination URL.
    adobeExpressUrl: "https://new.express.adobe.com/",
  },

  /* --------------------------------------------------------------------------
     2. OPTIONAL THEME OVERRIDES
     Leave empty ({}) to keep the exact default reference design tokens.
     Supported shorthand keys:
       primary, primaryHover, primaryDeep, accent, accentHover,
       bgMain, surface, textPrimary, textSecondary,
       radiusSm, radiusMd, radiusLg, radiusXl,
       fontHeading, fontBody, themeColor (PWA browser chrome colour)
     You may also pass raw CSS custom property names starting with "--".
     -------------------------------------------------------------------------- */
  theme: {
    // primary: "#eb1000",
    // accent: "#5448ff",
    // bgMain: "#f8fafc",
    // surface: "#ffffff",
    // radiusMd: "10px",
    // fontHeading: "'Inter', sans-serif",
    // fontBody: "'Inter', sans-serif",
  },

  /* --------------------------------------------------------------------------
     3. SECTIONS & NAVIGATION TOGGLES
     Toggle whole audiences (student / educator) or individual nav items on/off.
     Navbar, Home quick-action cards, Router, Mobile Drawer, and Bottom Tab Bar
     adapt automatically. Navigating to a disabled route redirects cleanly.
     -------------------------------------------------------------------------- */
  sections: {
    student: {
      enabled: true,
      label: "Student",
      nav: {
        login:      { enabled: true, label: "How to Login",       shortLabel: "Login" },
        activities: { enabled: true, label: "Student Activities", shortLabel: "Activities" },
        app:        { enabled: true, label: "Download the App",   shortLabel: "Get App" },
      },
    },
    educator: {
      enabled: true,
      label: "Educator",
      nav: {
        login: { enabled: true, label: "Teacher Login",          shortLabel: "Login" },
        cpd:   { enabled: true, label: "Teacher Training / CPD", shortLabel: "Training" },
        app:   { enabled: true, label: "Download the App",       shortLabel: "Get App" },
      },
    },
  },

  /* --------------------------------------------------------------------------
     4. STUDENT COPY BLOCKS
     -------------------------------------------------------------------------- */
  student: {
    home: {
      pageTitle: "Student Home",
      badge: "For Students",
      heading: "Your Region X Adobe Express for Education",
      tagline: "Empowering Your Region's students with next-gen digital creativity.",
      primaryCtaLabel: "Student Activities",
      secondaryCtaLabel: "How to Login",
      bottomLinkLabel: "Login to Adobe Express",
      cardsHeading: "Get Started in 3 Simple Steps",
      cardsSubtitle: "Everything you need to sign in, create projects, and use Adobe Express on any device.",
      quickCards: {
        login: {
          title: "How to Login",
          description: "Watch the walkthrough, follow the sign-in steps, and look up your school Student ID.",
          ctaLabel: "Open Guide",
        },
        activities: {
          title: "Student Activities",
          description: "Explore curated creative assignments, comic strips, posters, and AI design challenges.",
          ctaLabel: "Explore Activities",
        },
        app: {
          title: "Download the App",
          description: "Install Adobe Express on Android or iOS using direct store links or QR codes.",
          ctaLabel: "Get the App",
        },
      },
    },
    login: {
      pageTitle: "How to Login",
      badge: "Step-by-Step Guide",
      heading: "How to Login",
      lead: "Sign in to Adobe Express in under two minutes using your school-issued Student ID.",
      videoHeading: "Sign in to Adobe Express using your Student ID",
      videoDescription: "Watch this quick walkthrough to see how to sign in on your school computer, Chromebook, tablet, or mobile phone.",
      loginCtaLabel: "Go to Adobe Express Login",
      stepsHeading: "Steps to Log In",
      stepsSubtitle: "Follow these quick steps once you have your Student ID and password ready.",
    },
    activities: {
      pageTitle: "Student Activities",
      badge: "Creative Projects",
      heading: "Student Activities",
      lead: "Pick an activity below to open the guided portal and start creating with Adobe Express.",
      emptyMessage: "Student activity portals will appear here once configured.",
    },
    app: {
      pageTitle: "Download the App",
    },
  },

  /* --------------------------------------------------------------------------
     5. EDUCATOR COPY BLOCKS
     -------------------------------------------------------------------------- */
  educator: {
    home: {
      pageTitle: "Educator Home",
      badge: "For Educators",
      heading: "Your Region X Adobe Express for Education",
      tagline: "Empowering educators across Your Region to bring creative learning into every classroom.",
      primaryCtaLabel: "Teacher Login",
      secondaryCtaLabel: "Teacher Training / CPD",
      externalCtaLabel: "Sign In",
      cardsHeading: "Educator Resources & Tools",
      cardsSubtitle: "Activate your free educator account, join structured CPD training, and install the mobile app.",
      quickCards: {
        login: {
          title: "Teacher Login",
          description: "Activate your free Adobe Express for Education teacher account with step-by-step guidance.",
          ctaLabel: "Login Guide",
        },
        cpd: {
          title: "Teacher Training / CPD",
          description: "Join structured professional development modules and earn your CPD completion certificate.",
          ctaLabel: "View Training",
        },
        app: {
          title: "Download the App",
          description: "Get Adobe Express on Android and iOS tablets or phones for classroom demonstrations.",
          ctaLabel: "Get the App",
        },
      },
    },
    login: {
      pageTitle: "Teacher Login",
      badge: "For Teachers",
      heading: "Teacher Login",
      lead: "Create or sign in to your free Adobe Express for Education teacher account in minutes.",
      videoHeading: "Bring creative learning into every classroom",
      videoDescription: "Watch this walkthrough to sign up and log in with your school email and unlock ad-free classroom templates and safe generative AI tools.",
      loginCtaLabel: "Go to Adobe Express Login",
      helpFootnote: "Trouble signing in? Reach out to your school coordinator or programme help desk.",
      stepsHeading: "Steps to Log In",
      stepsSubtitle: "Use your school-issued email address to access Adobe Express for Education.",
    },
    cpd: {
      pageTitle: "Teacher Training / CPD",
      badge: "Professional Development",
      heading: "Teacher Training / CPD",
      lead: "Elevate your teaching practice with structured courses, classroom templates, and certified training.",
      videoHeading: "Programme Walkthrough",
      videoSubtitle: "Preview how educators complete CPD modules and earn official recognition.",
      emptyMessage: "Teacher training portals will appear here once configured.",
    },
    app: {
      pageTitle: "Download the App",
    },
  },

  /* --------------------------------------------------------------------------
     6. VIDEOS
     Provide either:
       - An empty string "" -> renders the polished "Tutorial video coming soon" slot
       - A plain URL string (YouTube, Google Drive, or direct .mp4/.webm)
       - Or an object: { url, title, subtitle, poster, badge }
     -------------------------------------------------------------------------- */
  videos: {
    studentLogin: {
      url: "",
      title: "Student Login Walkthrough",
      subtitle: "Tutorial video coming soon — follow the numbered steps below to sign in right away.",
      poster: "assets/tenants/sample/thumb-login-student.svg",
      badge: "Quick Guide",
    },
    studentApp: {
      url: "",
      title: "Signing In on the Mobile App",
      subtitle: "Tutorial video coming soon — install the app above and choose 'Continue with School Account'.",
      poster: "",
      badge: "Mobile Guide",
    },
    educatorLogin: {
      url: "",
      title: "Educator Sign-Up & Login Guide",
      subtitle: "Tutorial video coming soon — follow the teacher login steps below to activate your account.",
      poster: "assets/tenants/sample/thumb-login-educator.svg",
      badge: "For Teachers",
    },
    educatorCpd: {
      url: "",
      title: "Teacher Training & CPD Overview",
      subtitle: "Tutorial video coming soon — explore the CPD portals below to begin your certification.",
      poster: "",
      badge: "CPD Overview",
    },
    educatorApp: {
      url: "",
      title: "Using Adobe Express on Classroom Tablets",
      subtitle: "Tutorial video coming soon — scan a QR code above to download Adobe Express.",
      poster: "",
      badge: "Mobile Guide",
    },
  },

  /* --------------------------------------------------------------------------
     7. PORTAL / CONTENT CARDS
     Add any number of cards per section, with any titles, thumbnails, and links
     (query parameters like ?cohort=2026&utm_source=portal are fully preserved).
     -------------------------------------------------------------------------- */
  portals: {
    studentActivities: [
      {
        title: "Activity 1: Create a Visual Story",
        description: "Design an illustrated comic strip or infographic highlighting your school, community, or favourite science topic.",
        thumbnail: "assets/tenants/sample/thumb-activity-1.svg",
        link: "https://new.express.adobe.com/?source=sample-activity-1",
        buttonLabel: "Start Activity",
        badge: "Popular",
        badgeTone: "red",
        tags: ["Visual Storytelling", "Layout & Typography"],
      },
      {
        title: "Activity 2: Generative AI Poster",
        description: "Use classroom-safe text-to-image tools to craft an original poster and combine it with bold headings.",
        thumbnail: "assets/tenants/sample/thumb-activity-2.svg",
        link: "https://new.express.adobe.com/?source=sample-activity-2",
        buttonLabel: "Open Workspace",
        badge: "AI Skills",
        badgeTone: "blue",
        tags: ["Prompt Writing", "Safe AI Design"],
      },
      {
        title: "Activity 3: Animate a Character",
        description: "Record a short voiceover and turn your script into an animated explainer character in minutes.",
        thumbnail: "assets/tenants/sample/thumb-activity-3.svg",
        link: "https://new.express.adobe.com/?source=sample-activity-3",
        buttonLabel: "Try Animation",
        badge: "Audio + Video",
        badgeTone: "teal",
        tags: ["Voice Narration", "Digital Storytelling"],
      },
    ],
    educatorCpd: [
      {
        title: "CPD Foundation Course",
        description: "A structured professional development pathway covering lesson templates, student creativity rubrics, and classroom-safe AI.",
        thumbnail: "assets/tenants/sample/thumb-cpd-1.svg",
        link: "https://edex.adobe.com/?track=cpd-foundation",
        buttonLabel: "Open CPD Portal",
        badge: "Certified",
        badgeTone: "red",
        tags: ["Official Certification", "Self-Paced"],
      },
      {
        title: "Classroom Lesson Plans & Resource Hub",
        description: "Browse ready-to-teach lesson plans across grades, remixable worksheets, and assessment guides.",
        thumbnail: "assets/tenants/sample/thumb-cpd-2.svg",
        link: "https://www.adobe.com/education/express/?ref=educator-hub",
        buttonLabel: "Explore Resources",
        badge: "Templates",
        badgeTone: "blue",
        tags: ["Ready-to-Use", "All Subjects"],
      },
    ],
  },

  /* --------------------------------------------------------------------------
     8. APP DOWNLOAD (Per Audience — rendered by one shared AppDownload component)
     -------------------------------------------------------------------------- */
  appDownload: {
    student: {
      badge: "Empowering Digital Creativity",
      heading: "Create Beautiful School Projects With Adobe Express",
      paragraph: "Access classroom-safe generative AI tools, presentation templates, poster designs, video editing, and worksheets right on your phone or tablet.",
      playStoreUrl: "https://play.google.com/store/apps/details?id=com.adobe.spark.post",
      appStoreUrl: "https://apps.apple.com/app/adobe-express-ai-photo-video/id1051937863",
      qrAndroid: "assets/tenants/sample/qr-android.svg",
      qrIos: "assets/tenants/sample/qr-ios.svg",
      loginHelpTitle: "Need help logging in on mobile?",
      loginHelpText: "Watch how to sign in using your school Student ID after installing the app.",
      loginHelpButtonLabel: "Watch Login Help",
      loginHelpVideo: "",
    },
    educator: {
      badge: "Create Anywhere",
      heading: "Design Classroom Materials On Any Mobile Device",
      paragraph: "Prepare engaging lesson visuals, classroom posters, quick explainers, and student templates from your phone or tablet with Adobe Express for Education.",
      playStoreUrl: "https://play.google.com/store/apps/details?id=com.adobe.spark.post",
      appStoreUrl: "https://apps.apple.com/app/adobe-express-ai-photo-video/id1051937863",
      qrAndroid: "assets/tenants/sample/qr-android.svg",
      qrIos: "assets/tenants/sample/qr-ios.svg",
      loginHelpTitle: "Signing in as an educator on mobile?",
      loginHelpText: "See how to select your school account when opening Adobe Express on iOS or Android.",
      loginHelpButtonLabel: "Watch Login Help",
      loginHelpVideo: "",
    },
  },

  /* --------------------------------------------------------------------------
     9. EDITABLE "STEPS TO LOG IN" LISTS (Per Audience)
     -------------------------------------------------------------------------- */
  loginSteps: {
    student: [
      {
        title: "Find your Student ID & Password",
        description: "Use the Student Credentials lookup tool above (or ask your class teacher) to get your official school Student ID and password.",
      },
      {
        title: "Open Adobe Express",
        description: "Visit new.express.adobe.com on your browser or open the Adobe Express mobile app and tap Sign In.",
      },
      {
        title: "Enter your Student Email ID",
        description: "Type your Student ID carefully and choose 'Company or School Account' if prompted.",
      },
      {
        title: "Enter your Password & Start Creating",
        description: "Paste or enter your password to open your ad-free Adobe Express workspace and start your activities.",
      },
    ],
    educator: [
      {
        title: "Open Adobe Express for Education",
        description: "Go to new.express.adobe.com and click Sign In or Sign Up for Free.",
      },
      {
        title: "Use your School or Organisation Email",
        description: "Enter your official educator email address (avoid using a personal email account).",
      },
      {
        title: "Select School Account",
        description: "When prompted to choose an account type, select 'Company or School Account' and complete sign-in.",
      },
      {
        title: "Explore Templates & CPD Training",
        description: "Access classroom templates, manage student projects, and visit the Teacher Training / CPD tab.",
      },
    ],
  },

  /* --------------------------------------------------------------------------
     10. CREDENTIAL LOOKUP CONFIGURATION
     Set `enabled: false` to hide the credential lookup widget completely
     (the Student Login page will show only the tutorial video and login steps).
     -------------------------------------------------------------------------- */
  credentials: {
    enabled: true,
    dataSource: "mock", // "mock" | "sheets"
    sheetsEndpoint: "", // Google Apps Script Web App URL when dataSource === "sheets"
    mockDataBase: "data/mock", // Optional custom mock folder per tenant
    rateLimit: {
      max: 10,
      windowMinutes: 5,
    },
    heading: "Find Your Student Login Credentials",
    description: "Select your school, class, and name or roll number to view your Adobe Express Student ID and password.",
    privacyNote: "For student privacy, passwords remain masked until revealed and are never stored in browser cache. Lookups are rate-limited.",
  },

  /* --------------------------------------------------------------------------
     11. ANALYTICS (GA4)
     Leave ga4MeasurementId empty ("") to disable analytics completely.
     -------------------------------------------------------------------------- */
  analytics: {
    ga4MeasurementId: "",
  },

  /* --------------------------------------------------------------------------
     11b. OPTIONAL UNDER-CONSTRUCTION LOCK SCREEN
     Set `enabled: true` to freeze the page behind a branded "Under Construction"
     frosted screen before launch. Flip back to `false` when ready to go live.
     -------------------------------------------------------------------------- */
  underConstruction: {
    enabled: false,
    badge: "Under Construction",
    heading: "Site Is Under Construction",
    description: "We are setting up this portal and will launch shortly.",
    statusText: "Coming Soon • Stay Tuned",
  },

  /* --------------------------------------------------------------------------
     12. OPTIONAL I18N COPY OVERRIDES (en default)
     Add translated strings keyed by locale code to localise UI chrome later.
     -------------------------------------------------------------------------- */
  i18n: {
    defaultLocale: "en",
    strings: {
      en: {
        skipToMain: "Skip to main content",
        goHome: "Go home",
        pageNotFoundTitle: "Page not found",
        pageNotFoundDesc: "We couldn't find that page. It may have moved, or the link may be incomplete.",
        copiedToast: "Copied to clipboard!",
        scanToDownload: "Scan to Download App",
        scanSubtitle: "Point your phone camera at a code to open the store.",
        tapToEnlarge: "Tap a code to enlarge it",
        back: "Back",
        startOver: "Start over",
        close: "Close",
      },
    },
  },
};
