/**
 * Default neutral sample tenant ("Your Region X Adobe Express for Education").
 * Self-contained reference deployment with neutral copy, placeholder assets,
 * and mock credential data.
 */

export default {
  brand: {
    appName: "Your Region X Adobe Express for Education",
    shortName: "Your Region X Adobe Express",
    tagline: "Empowering students and educators across Your Region with next-gen digital creativity.",
    logo: "assets/tenants/sample/logo.svg",
    favicon: "assets/tenants/sample/favicon.svg",
    ogImage: "assets/tenants/sample/og-image.svg",
    bgImage: "assets/shared/ambient-bg.svg",
    heroVisual: "assets/tenants/sample/hero-visual.svg",
    regionName: "Your Region",
    regionBadgeMeta: "EDUCATION PORTAL",
    footerText: "Your Region Education Initiative in collaboration with Adobe Express for Education.",
    supportEmail: "support@example-edu.org",
    supportPhone: "",
    adobeExpressUrl: "https://new.express.adobe.com/",
  },

  // Empty theme object preserves the exact reference palette, radii, and Inter typography.
  theme: {},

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

  student: {
    home: {
      pageTitle: "Student Home",
      badge: "For Students",
      heading: "Your Region X Adobe Express for Education",
      tagline: "Empowering Your Region's academic community with next-gen digital creativity.",
      primaryCtaLabel: "Student Activities",
      secondaryCtaLabel: "How to Login",
      bottomLinkLabel: "Login to Adobe Express",
      cardsHeading: "Get Started in 3 Simple Steps",
      cardsSubtitle: "Everything students need to sign in, explore creative projects, and install Adobe Express.",
      quickCards: {
        login: {
          title: "How to Login",
          description: "Watch the sign-in walkthrough, follow the quick steps, and look up your school Student ID.",
          ctaLabel: "Open Login Guide",
        },
        activities: {
          title: "Student Activities",
          description: "Explore curated comic strips, generative AI posters, and animated storytelling challenges.",
          ctaLabel: "Explore Activities",
        },
        app: {
          title: "Download the App",
          description: "Get Adobe Express on Android or iOS using direct app store buttons or scannable QR codes.",
          ctaLabel: "Get the App",
        },
      },
    },
    login: {
      pageTitle: "How to Login",
      badge: "Step-by-Step Guide",
      heading: "How to Login",
      lead: "Sign in to Adobe Express in under two minutes using your school Student ID.",
      videoHeading: "Sign in to Adobe Express in under two minutes using your school Student ID.",
      videoDescription: "Watch this quick walkthrough to see how to sign in to Adobe Express on your school computer, Chromebook, tablet, or mobile phone.",
      loginCtaLabel: "Go to Adobe Express Login",
      stepsHeading: "Steps to Log In",
      stepsSubtitle: "Follow these four steps once you have your Student ID and password ready.",
    },
    activities: {
      pageTitle: "Student Activities",
      badge: "Creative Projects",
      heading: "Student Activities",
      lead: "Choose a guided creative activity below to launch Adobe Express and build your next project.",
      emptyMessage: "No student activity portals are configured yet.",
    },
    app: {
      pageTitle: "Download the App",
    },
  },

  educator: {
    home: {
      pageTitle: "Educator Home",
      badge: "For Educators",
      heading: "Your Region X Adobe Express for Education",
      tagline: "Empowering educators across Your Region to bring creative learning into every classroom.",
      primaryCtaLabel: "Teacher Login",
      secondaryCtaLabel: "Teacher Training / CPD",
      externalCtaLabel: "Sign In",
      cardsHeading: "Educator Hub & Resources",
      cardsSubtitle: "Set up your free educator account, complete structured CPD training, and install the mobile app.",
      quickCards: {
        login: {
          title: "Teacher Login",
          description: "Create or sign in to your free Adobe Express for Education educator account with your school email.",
          ctaLabel: "Teacher Guide",
        },
        cpd: {
          title: "Teacher Training / CPD",
          description: "Complete structured professional development courses and earn your official CPD certificate.",
          ctaLabel: "Open Training",
        },
        app: {
          title: "Download the App",
          description: "Install Adobe Express on classroom tablets or phones via direct store links or QR codes.",
          ctaLabel: "Get the App",
        },
      },
    },
    login: {
      pageTitle: "Teacher Login",
      badge: "For Teachers",
      heading: "Teacher Login",
      lead: "Create your free Adobe Express for Education teacher account in minutes.",
      videoHeading: "Empowering teachers to bring creative learning into every classroom.",
      videoDescription: "Follow the walkthrough and sign-in steps below to unlock ready-to-use classroom templates, lesson activities, and classroom-safe generative AI tools.",
      loginCtaLabel: "Go to Adobe Express Login",
      helpFootnote: "Trouble signing in? Contact your school coordinator or programme help desk.",
      stepsHeading: "Steps to Log In",
      stepsSubtitle: "Use your official school or organisation email address to activate Adobe Express.",
    },
    cpd: {
      pageTitle: "Teacher Training / CPD",
      badge: "Professional Development",
      heading: "Teacher Training / CPD",
      lead: "Elevate your teaching practice with structured, certified professional development and lesson resources.",
      videoHeading: "CPD Programme Overview",
      videoSubtitle: "Watch how educators complete self-paced modules and earn their CPD completion certificate.",
      emptyMessage: "No educator training portals are configured yet.",
    },
    app: {
      pageTitle: "Download the App",
    },
  },

  videos: {
    studentLogin: {
      url: "",
      title: "Fast Adobe Express Login Guide for Beginners",
      subtitle: "Tutorial video coming soon — follow the numbered steps or look up your credentials below.",
      poster: "assets/tenants/sample/thumb-login-student.svg",
      badge: "Quick Guide",
    },
    studentApp: {
      url: "",
      title: "Mobile App Sign-In Walkthrough",
      subtitle: "Tutorial video coming soon — install the app above and tap Sign In with School Account.",
      poster: "",
      badge: "Mobile Guide",
    },
    educatorLogin: {
      url: "",
      title: "Teacher Sign-Up & Login Walkthrough",
      subtitle: "Tutorial video coming soon — follow the numbered steps below to sign in with your school email.",
      poster: "assets/tenants/sample/thumb-login-educator.svg",
      badge: "For Teachers",
    },
    educatorCpd: {
      url: "",
      title: "Teacher Training / CPD Walkthrough",
      subtitle: "Tutorial video coming soon — open a training portal below to get started.",
      poster: "",
      badge: "CPD Overview",
    },
    educatorApp: {
      url: "",
      title: "Adobe Express on Classroom Tablets",
      subtitle: "Tutorial video coming soon — scan either QR code above to download the mobile app.",
      poster: "",
      badge: "Mobile Guide",
    },
  },

  portals: {
    studentActivities: [
      {
        title: "Activity 1: Make a Comic Strip",
        description: "Turn a science concept, history moment, or local story into a colourful multi-panel comic strip using Adobe Express templates.",
        thumbnail: "assets/tenants/sample/thumb-activity-1.svg",
        link: "https://new.express.adobe.com/?activity=comic-strip&cohort=sample",
        buttonLabel: "Start Activity",
        badge: "Step 1",
        badgeTone: "red",
        tags: ["Visual Storytelling", "Layout & Typography"],
      },
      {
        title: "Activity 2: Generative AI Poster",
        description: "Practise writing creative prompts with classroom-safe generative AI to design an original awareness or event poster.",
        thumbnail: "assets/tenants/sample/thumb-activity-2.svg",
        link: "https://new.express.adobe.com/?activity=ai-poster&cohort=sample",
        buttonLabel: "Create Poster",
        badge: "AI Skills",
        badgeTone: "blue",
        tags: ["Prompt Writing", "Classroom-Safe AI"],
      },
      {
        title: "Activity 3: Animate a Character",
        description: "Choose a character, record a short voice explanation, and bring your classroom presentation to life with animation.",
        thumbnail: "assets/tenants/sample/thumb-activity-3.svg",
        link: "https://new.express.adobe.com/?activity=animate-character&cohort=sample",
        buttonLabel: "Try Animation",
        badge: "Audio + Video",
        badgeTone: "teal",
        tags: ["Voice Narration", "Animated Explainer"],
      },
    ],
    educatorCpd: [
      {
        title: "CPD Foundation Course",
        description: "Structured professional development designed to help educators integrate visual design, video stories, and safe generative AI across subjects.",
        thumbnail: "assets/tenants/sample/thumb-cpd-1.svg",
        link: "https://edex.adobe.com/?course=cpd-foundation&region=sample",
        buttonLabel: "Open CPD Portal",
        badge: "Certified",
        badgeTone: "red",
        tags: ["Official CPD Certification", "Interactive Pedagogy", "Certificate on Completion"],
      },
      {
        title: "Classroom Templates & Lesson Library",
        description: "Discover remixable classroom worksheets, presentation decks, and student project rubrics ready for immediate classroom use.",
        thumbnail: "assets/tenants/sample/thumb-cpd-2.svg",
        link: "https://www.adobe.com/education/express/?source=educator-library",
        buttonLabel: "Browse Templates",
        badge: "Resources",
        badgeTone: "blue",
        tags: ["Lesson Plans", "All Grade Levels"],
      },
    ],
  },

  appDownload: {
    student: {
      badge: "Empowering Digital Creativity",
      heading: "Create Beautiful Classroom Work With Adobe Express",
      paragraph: "Adobe Express for Education gives students and teachers access to powerful generative AI tools, ready-to-use school presentation templates, poster designs, video editing features, and classroom worksheets. Download the app today and unleash your imagination.",
      playStoreUrl: "https://play.google.com/store/apps/details?id=com.adobe.spark.post",
      appStoreUrl: "https://apps.apple.com/app/adobe-express-ai-photo-video/id1051937863",
      qrAndroid: "assets/tenants/sample/qr-android.svg",
      qrIos: "assets/tenants/sample/qr-ios.svg",
      loginHelpTitle: "Need help logging in on your phone?",
      loginHelpText: "View a quick guide on signing in with your school Student ID inside the mobile app.",
      loginHelpButtonLabel: "Login Help",
      loginHelpVideo: "",
    },
    educator: {
      badge: "Empowering Digital Creativity",
      heading: "Create Engaging Classroom Resources On Mobile",
      paragraph: "Build visual lesson aids, classroom posters, quick student explainers, and remixable worksheets from your phone or tablet with Adobe Express for Education.",
      playStoreUrl: "https://play.google.com/store/apps/details?id=com.adobe.spark.post",
      appStoreUrl: "https://apps.apple.com/app/adobe-express-ai-photo-video/id1051937863",
      qrAndroid: "assets/tenants/sample/qr-android.svg",
      qrIos: "assets/tenants/sample/qr-ios.svg",
      loginHelpTitle: "Signing in as an educator on mobile?",
      loginHelpText: "See how to sign in using your school-issued teacher email address on Android or iOS.",
      loginHelpButtonLabel: "Login Help",
      loginHelpVideo: "",
    },
  },

  loginSteps: {
    student: [
      {
        title: "Look up your Student ID & Password",
        description: "Use the Student Credentials lookup tool above (or ask your class teacher) to find your Student ID and reveal your password.",
      },
      {
        title: "Open Adobe Express",
        description: "Go to new.express.adobe.com on your browser or open the Adobe Express app on your phone or tablet.",
      },
      {
        title: "Enter your Student ID",
        description: "Copy and paste your Student ID, then choose 'Company or School Account' if asked.",
      },
      {
        title: "Sign in & Start Creating",
        description: "Enter your password to access your free, ad-free Adobe Express workspace.",
      },
    ],
    educator: [
      {
        title: "Open Adobe Express for Education",
        description: "Visit new.express.adobe.com and choose Sign In or Sign Up for Free.",
      },
      {
        title: "Enter your School Email",
        description: "Sign in with your school or organisation email address instead of a personal account.",
      },
      {
        title: "Choose School Account",
        description: "When prompted, select 'Company or School Account' and follow your organisation's login prompt.",
      },
      {
        title: "Explore Classroom Templates & CPD",
        description: "Start building visual lessons and open the Teacher Training / CPD tab for certification.",
      },
    ],
  },

  credentials: {
    enabled: true,
    dataSource: "mock",
    sheetsEndpoint: "",
    mockDataBase: "data/mock",
    rateLimit: {
      max: 10,
      windowMinutes: 5,
    },
    heading: "Find Your Student Login Credentials",
    description: "Select your school, class & section, and search by your name or roll number.",
    privacyNote: "Student credentials are fetched on demand only, passwords are masked by default, and responses are never cached offline.",
  },

  analytics: {
    ga4MeasurementId: "",
  },

  underConstruction: {
    enabled: false,
    badge: "Under Construction",
    heading: "Site Is Under Construction",
    description: "We are setting up this portal and will launch shortly.",
    statusText: "Coming Soon • Stay Tuned",
  },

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
