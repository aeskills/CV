/**
 * Chinmaya Vidyalaya X Adobe Express for Education — Tenant Config
 * Refined Kesariya (Sacred Saffron) & Warm Off-White (Ivory Pearl) color theory
 * with bespoke Plus Jakarta Sans + DM Sans + Playfair Display typography.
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
    showHeaderLogo: false,
    showFooterLogo: false,
    showDesktopNav: false,
    footerMinimalTitleOnly: true,
    favicon: "assets/tenants/chinmaya-vidyalaya/favicon.svg",
    ogImage: "assets/tenants/chinmaya-vidyalaya/og-image.svg",
    bgImage: "assets/tenants/chinmaya-vidyalaya/bg-light-orange.jpg",
    heroVisual: "assets/tenants/chinmaya-vidyalaya/hero-backdrop.jpg",
    heroVisualMobile: "assets/tenants/chinmaya-vidyalaya/hero-backdrop-mobile.jpg",
    heroVisualAura: "",
    heroVisualStyle: "backdrop",
    heroVisualAlt: "Chinmaya Vidyalaya students and educators creating with Adobe Express",
    heroVisualCaption: "",
    heroVisualSubcaption: "",
    regionName: "Chinmaya Vidyalaya",
    regionBadgeMeta: "EDUCATION PORTAL",
    footerText: "Chinmaya Vidyalaya in collaboration with Adobe Express for Education.",
    supportEmail: "",
    supportPhone: "",
  },

  /* --------------------------------------------------------------------------
     KESARIYA (SAFFRON) & WARM OFF-WHITE COLOR THEORY + EYE-CATCHING FONTS
     -------------------------------------------------------------------------- */
  theme: {
    themeColor: "#fcf8f2",

    // Expressive Typography: Plus Jakarta Sans (Display) + DM Sans (Body) + Playfair Display (Editorial)
    googleFontsUrl:
      "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap",
    fontHeading: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    fontBody: "'DM Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    "--font-editorial": "'Playfair Display', Georgia, serif",

    // Primary Kesariya (Radiant Saffron Orange)
    primary: "#e85d04",
    primaryHover: "#ff6b00",
    primaryDeep: "#c84300",
    primaryDarker: "#9d3200",
    "--color-primary-light": "rgba(232, 93, 4, 0.08)",
    "--color-primary-soft": "rgba(232, 93, 4, 0.14)",
    "--color-primary-border": "rgba(232, 93, 4, 0.28)",

    // Secondary Marigold / Warm Gold Accent
    accent: "#d97706",
    accentHover: "#b45309",
    accentActive: "#92400e",
    "--color-accent-deep": "#b45309",
    accentSoft: "#fff0db",
    accentInk: "#9a3412",
    "--color-accent-tint": "rgba(232, 93, 4, 0.07)",
    "--color-accent-border": "rgba(232, 93, 4, 0.26)",
    "--color-accent-hover-border": "rgba(232, 93, 4, 0.52)",

    // Luminous Off-White Surfaces (Ivory / Alabaster Pearl / Sandalwood Cream)
    bgMain: "#fcf8f2",
    surface: "#fffdf9",
    surfaceElevated: "#faf3e8",
    surfaceMuted: "#fcf6ec",
    surfaceSunken: "#f5e9d8",
    "--color-surface-track": "#f0dec6",

    // Warm Deep Teak & Chestnut Typography (rich harmony with Kesariya)
    textPrimary: "#2a1508",
    "--color-text-strong": "#221006",
    "--color-text-lead": "#432412",
    textSecondary: "#593722",
    "--color-text-light": "#6f4830",
    "--color-text-body": "#5e3d28",
    textMuted: "#86634b",
    "--color-text-subtle": "#916d55",
    "--color-text-placeholder": "#b5957e",

    // Delicate Warm Sandstone Borders
    border: "#ecd7bd",
    "--color-border-soft": "rgba(180, 83, 9, 0.13)",
    "--color-border-hairline": "#f2e2cd",
    "--color-border-faint": "#faf1e4",
    "--color-border-hover": "#e85d04",

    // Frosted Off-White Glass Chrome + Soft Kesariya Glow Backdrop
    "--site-bg-opacity": "0.46",
    "--site-bg-tint":
      "linear-gradient(180deg, rgba(252, 248, 242, 0.48) 0%, rgba(255, 246, 234, 0.64) 100%)",
    "--header-bg": "rgba(255, 252, 246, 0.88)",
    "--header-border": "rgba(232, 93, 4, 0.15)",
    "--footer-bg": "rgba(255, 252, 246, 0.82)",
    "--switch-border": "rgba(232, 93, 4, 0.22)",

    // Luminous Kesariya Buttons & Active Role Toggle
    "--btn-primary-bg": "linear-gradient(135deg, #ff6b00 0%, #e04f00 100%)",
    "--btn-primary-hover-bg": "linear-gradient(135deg, #ff7e1a 0%, #e85d04 100%)",
    "--switch-active-bg": "linear-gradient(135deg, #ff6b00 0%, #dc4a00 100%)",

    // Harmonized Quick-Action Card Icon Badges (Kesariya, Sunlit Gold, Deep Terracotta)
    "--quick-icon-1-bg": "#ffebd6",
    "--quick-icon-1-color": "#e85d04",
    "--quick-icon-2-bg": "#fef3c7",
    "--quick-icon-2-color": "#b45309",
    "--quick-icon-3-bg": "#fde4cf",
    "--quick-icon-3-color": "#c84300",

    // Eye-Catching Kesariya & Gold Gradients
    "--gradient-hero-text":
      "linear-gradient(125deg, #2a1508 0%, #9e3400 35%, #e85d04 70%, #f4a100 100%)",
    "--gradient-hero-banner-title":
      "linear-gradient(125deg, #2a1508 0%, #9e3400 34%, #e85d04 68%, #f4a100 100%)",
    "--gradient-hero-border":
      "linear-gradient(90deg, #d93800 0%, #ff6b00 28%, #ffb703 55%, #ff7b1c 80%, #d93800 100%)",
    "--gradient-page-title":
      "linear-gradient(125deg, #2a1508 0%, #9e3400 40%, #e85d04 74%, #f4a100 100%)",
    "--gradient-logo": "linear-gradient(135deg, #ff6b00, #c84300)",
    "--gradient-red": "linear-gradient(135deg, #ff6b00, #d94800)",
    "--gradient-accent": "linear-gradient(135deg, #ff6b00, #f4a100)",
    "--gradient-accent-hover": "linear-gradient(135deg, #e85d04, #d97706)",
    "--gradient-blue": "linear-gradient(135deg, #f4a100, #d97706)",
    "--gradient-tutorial": "linear-gradient(135deg, #fffdf9 0%, #fff4e4 100%)",
    "--video-slot-bg": "linear-gradient(135deg, #3b1406 0%, #7c2d12 55%, #230f07 100%)",

    // Off-White Pearl Hero Banner with Subtle Sunlit Kesariya Wash
    "--hero-banner-bg":
      "radial-gradient(circle at 92% 14%, rgba(255, 174, 52, 0.16), transparent 46%), radial-gradient(circle at 8% 90%, rgba(232, 93, 4, 0.09), transparent 48%), linear-gradient(135deg, rgba(255, 253, 249, 0.96) 0%, rgba(255, 248, 238, 0.94) 55%, rgba(254, 242, 224, 0.95) 100%)",
    "--hero-banner-border": "rgba(232, 93, 4, 0.24)",
    "--hero-banner-hover-border": "rgba(232, 93, 4, 0.44)",
    "--hero-banner-shadow":
      "0 20px 44px -12px rgba(232, 93, 4, 0.13), 0 8px 22px -6px rgba(244, 161, 0, 0.1), 0 1px 3px rgba(42, 21, 8, 0.05)",
    "--hero-banner-hover-shadow":
      "0 28px 58px -12px rgba(232, 93, 4, 0.19), 0 12px 28px -6px rgba(244, 161, 0, 0.14), 0 2px 5px rgba(42, 21, 8, 0.06)",
    "--hero-orb-1": "#ff7b1c",
    "--hero-orb-2": "#ffb703",
    "--hero-orb-3": "#fb923c",
    "--hero-sparkle-1": "#e85d04",
    "--hero-sparkle-2": "#f4a100",
    "--hero-sparkle-3": "#ff7b1c",
    "--hero-sparkle-4": "#d93800",
    "--hero-visual-glow":
      "radial-gradient(circle, rgba(255, 107, 0, 0.28) 0%, rgba(255, 183, 3, 0.22) 48%, transparent 74%)",
    "--hero-portrait-border": "rgba(232, 93, 4, 0.3)",
    "--hero-portrait-shadow":
      "0 0 0 1px rgba(244, 161, 0, 0.25), 0 22px 48px -10px rgba(232, 93, 4, 0.24), 0 8px 20px -6px rgba(42, 21, 8, 0.12)",

    // Soft Warm Shadows
    "--shadow-card": "0 8px 24px rgba(154, 52, 18, 0.06), 0 2px 6px rgba(42, 21, 8, 0.03)",
    "--shadow-card-hover": "0 18px 38px rgba(232, 93, 4, 0.13), 0 4px 12px rgba(42, 21, 8, 0.05)",
    "--shadow-header": "0 4px 24px rgba(154, 52, 18, 0.08)",
    "--shadow-btn-primary": "0 6px 18px -2px rgba(232, 93, 4, 0.36)",
    "--shadow-btn-primary-hover": "0 10px 26px -2px rgba(232, 93, 4, 0.46)",
    "--shadow-btn-accent": "0 6px 18px -2px rgba(217, 119, 6, 0.35)",
    "--shadow-btn-accent-hover": "0 10px 26px -2px rgba(217, 119, 6, 0.46)",
    "--shadow-toggle-active": "0 4px 14px rgba(232, 93, 4, 0.38)",
    "--shadow-input-focus": "0 6px 22px rgba(232, 93, 4, 0.2)",
    "--shadow-badge": "0 2px 10px rgba(232, 93, 4, 0.12)",
  },

  underConstruction: {
    enabled: false,
    badge: "Under Construction",
    heading: "Site Is Under Construction",
    description:
      "We are currently setting up the official Chinmaya Vidyalaya X Adobe Express for Education portal for students and educators.",
    statusText: "Coming Soon • Stay Tuned",
  },

  credentials: {
    ...sample.credentials,
    enabled: false,
  },

  analytics: {
    ga4MeasurementId: "G-6WZ4L654EF",
  },

  youtubePromo: {
    enabled: true,
    showNavbarButton: true,
    badge: "YOUTUBE CHANNEL",
    channelName: "Create Joy Happiness",
    channelHandle: "@createjoyhappiness",
    channelUrl: "https://www.youtube.com/@createjoyhappiness",
    subscribeUrl: "https://www.youtube.com/@createjoyhappiness?sub_confirmation=1",
    heading: "Explore Adobe Express Independently!",
    description:
      "Subscribe to our YouTube channel for Adobe Express tutorials, AI design tips, and live learning sessions for students & teachers.",
    highlights: ["🎬 Quick Tutorials", "✨ AI Creativity Tips", "📡 Live Sessions"],
    ctaLabel: "Subscribe on YouTube",
    continueLabel: "Continue to Portal →",
    navButtonLabel: "YouTube Tutorials",
    navAlertText: "Subscribe on YouTube to explore Adobe Express independently.",
  },

  student: {
    ...sample.student,
    home: {
      ...sample.student.home,
      streamMode: true,
      showSecondaryCta: false,
      showQuickCards: false,
      heading: "Chinmaya Vidyalaya X Adobe Express for Education",
      tagline: "Empowering Chinmaya Vidyalaya students with next-gen digital creativity.",
    },
    login: {
      ...sample.student.login,
      badge: "Step-by-Step Guide",
      heading: "How to Login",
      videoHeading: "Sign in to Adobe Express in under two minutes using your school Student ID.",
      videoDescription:
        "Watch this quick walkthrough for beginners to see how to sign in to Adobe Express on your school computer, Chromebook, tablet, or phone. Get your Adobe Express official Student ID and password from your School Teacher.",
      loginCtaLabel: "Go to Adobe Express Login",
    },
  },

  videos: {
    ...sample.videos,
    studentLogin: {
      url: "https://www.youtube.com/watch?v=y7da9oY5HbE",
      title: "Fast Adobe Express Login Guide for Beginners",
      subtitle: "Watch this quick walkthrough to sign in to Adobe Express.",
      poster: "assets/tenants/chinmaya-vidyalaya/thumb-login-student.svg",
      badge: "Quick Guide",
    },
  },

  educator: {
    ...sample.educator,
    home: {
      ...sample.educator.home,
      streamMode: true,
      showPrimaryCta: true,
      primaryCtaLabel: "Sign in",
      primaryCtaUrl: "https://new.express.adobe.com/",
      showExternalCta: false,
      showSecondaryCta: false,
      showQuickCards: false,
      heading: "Chinmaya Vidyalaya X Adobe Express for Education",
      tagline: "Empowering Chinmaya Vidyalaya educators to bring creative learning into every classroom.",
      cpdGuide: {
        badge: "Educator Quick Guide",
        heading: "CPD Quick Certificate Guide",
        lead: "A fast, step-by-step guide for Chinmaya Vidyalaya educators to complete their Adobe Express CPD training and earn an official certificate.",
        thumbnail: "assets/tenants/chinmaya-vidyalaya/thumb-cpd-certificate-guide.svg",
        thumbnailAlt: "CPD Quick Certificate Guide for Chinmaya Vidyalaya educators",
        cardHeading: "Earn your official Adobe Express CPD Certificate step by step.",
        cardBody:
          "Open the interactive CPD Quick Certificate Guide to view clear instructions for completing your educator modules and downloading your verified Adobe Express for Education CPD certificate.",
        tags: ["Step-by-Step Guide", "Official CPD Certificate", "Free for Educators"],
        buttonLabel: "Open CPD Quick Certificate Guide",
        link: "https://aeskills.github.io/CPD-Certificate/",
      },
      cpdCapsule: {
        enabled: true,
        heading: "To Explore Teacher Training, Visit CPD",
        tag: "Teacher CPD Portal",
        subtitle: "CPD — Continuing Professional Development Portal for Educators",
        buttonLabel: "Click Here",
        link: "https://aeskills.github.io/CPD/",
      },
    },
  },

  /* --------------------------------------------------------------------------
     STUDENT ACTIVITIES STUDIO (Populated verbatim from Adobe-Express-for-Education-Activities-2.pdf)
     -------------------------------------------------------------------------- */
  activitiesStudio: {
    enabled: true,
    badge: "Student Activities",
    heading: "Earn Your Certificate",
    lead: "Hello, students and teachers! Every classroom is full of stories, ideas and imagination. Complete all three Adobe Express activities below, paste each creation link in its activity box, and get your Certificate of Participation.",
    validityText: "",
    detailsHeading: "Chinmaya Vidyalaya X Adobe Express for Education — Student Details",
    detailsSubheading:
      "Enter your details carefully — your name and school will be printed on your completion certificate.",
    schoolPlaceholder: "e.g. Chinmaya Vidyalaya",
    consentLabel: "I agree that my name will be used for my certificate. *",
    getCertificateLabel: "Get Certificate",
    certificateTitle: "Certificate of Participation",
    certificateSubtitle:
      "has successfully completed all three Adobe Express for Education creative activities — Make a Comic Strip, Generate an Image, and Animate a Character.",
    certPrefix: "CV-AE",
    submissionEndpoint:
      "https://script.google.com/macros/s/AKfycbydrxZBctbz7QS7Rxcs6tatRYoiD2aPnANMRngLX0OcJRPsiurdLT5ll8z4wgt-ywnM/exec",

    activities: [
      {
        title: "Activity 1: Make a Comic Strip",
        skills: ["Creative thinking", "Storytelling", "Visual communication", "Digital design"],
        instructions:
          "Imagine you are a comic book author! Think of a short story, create your own characters, and type your story into the Adobe Express Comic Strip maker. Add fun dialogues and bright pictures to bring it to life.",
        ideasHeading: "Story ideas (pick one or write your own):",
        ideas: [
          {
            title: "The water saver",
            text: "A student notices a tap left running in the school washroom every day. She puts up reminder posters, and soon the whole school starts saving water.",
          },
          {
            title: "Clean classroom challenge",
            text: "A class is always messy after lunch. The students make a game out of cleaning up, and their classroom wins the cleanest class award.",
          },
          {
            title: "The new student",
            text: "A new student joins the class and feels shy and alone. One kind classmate invites him to play, and soon he has a group of friends.",
          },
          {
            title: "The science fair surprise",
            text: "A team's volcano model stops working on the day of the science fair. They work together, fix it just in time, and learn what went wrong.",
          },
          {
            title: "Plant a tree day",
            text: "A group of friends plant a small tree in the school garden. They take turns watering it, and years later it gives shade to new students.",
          },
          {
            title: "Road safety hero",
            text: "A girl teaches her little brother how to cross the road safely: stop, look both ways, and use the zebra crossing.",
          },
          {
            title: "The lost library book",
            text: "A boy loses a library book and is scared to tell the teacher. He finally tells the truth, and the class helps him find it.",
          },
          {
            title: "A raindrop's journey (for teachers)",
            text: "Explain the water cycle as a comic. A raindrop called Drip falls from a cloud, flows into a river, warms up in the sun, and rises back into the sky.",
          },
        ],
        ctaLabel: "Make Your Comic Strip on Adobe Express",
        ctaUrl: "https://express.adobe.com/comic-strip?source=bts-task-row",
        tutorialButtonLabel: "Watch Video Tutorial",
        tutorialVideoUrl: "https://youtu.be/yo18LrVT1jk",
        linkLabel: "Paste Your Activity 1: Comic Strip Adobe Express Link *",
        linkPlaceholder: "https://new.express.adobe.com/...",
        demo: {
          type: "image",
          badge: "Demo Creation",
          image: "assets/tenants/chinmaya-vidyalaya/activities/activity1-comic-demo.jpg",
          imageAlt: "One Choice Makes a Difference — 5-panel comic strip demo creation",
          captionLabel: "Demo Creation:",
          captionText:
            "\"One Choice Makes a Difference\" — a 5-panel school recycling comic strip created using Adobe Express.",
        },
      },
      {
        title: "Activity 2: Generate an Image",
        skills: ["Imagination", "Prompt writing", "Observation", "Visual design"],
        instructions:
          "Think of a place, an idea or a moment you would love to see as a picture. Go to the Adobe Express homepage and click Generate image. Describe your picture in words: who or what is in it, where it is, and what style you want. Not happy with the result? Add more details and try again!",
        ideasHeading: "Prompt ideas (pick one or write your own):",
        ideas: [
          {
            title: "My dream school",
            text: "A colourful school building with a rooftop garden, a big library with bean bags, and children playing in a sunny playground, cartoon style.",
          },
          {
            title: "Classroom of the future",
            text: "A bright classroom in the year 2050, with floating screens, friendly robot helpers and students working together, 3D cartoon style.",
          },
          {
            title: "Solar system",
            text: "The eight planets of the solar system lined up around a glowing sun, with stars and a small rocket flying past, bright and fun.",
          },
          {
            title: "Rainy day",
            text: "Children in colourful raincoats jumping in puddles on a rainy street, paper boats floating in the water, watercolour style.",
          },
          {
            title: "Forest friends",
            text: "A deer, a rabbit, an owl and a squirrel having a picnic in a green forest clearing, soft and cute storybook style.",
          },
          {
            title: "Busy market",
            text: "A busy outdoor market with fruit and vegetable stalls, people shopping, and bright umbrellas over the shops, warm morning light.",
          },
          {
            title: "Under the sea",
            text: "A coral reef full of colourful fish, a sea turtle and an octopus, with sunlight shining through the blue water, realistic.",
          },
          {
            title: "Festival celebration",
            text: "Families celebrating a festival together at night, with lights, music, colourful clothes and fireworks in the sky, joyful and festive.",
          },
        ],
        ctaLabel: "Generate Your Image on Adobe Express",
        ctaUrl: "https://express.adobe.com/",
        linkLabel: "Paste Your Activity 2: Generated Image Adobe Express Link *",
        linkPlaceholder: "https://new.express.adobe.com/...",
        demo: {
          type: "collage",
          badge: "4-Image Demo Collage",
          images: [
            "assets/tenants/chinmaya-vidyalaya/activities/activity2-demo-1.jpg",
            "assets/tenants/chinmaya-vidyalaya/activities/activity2-demo-2.jpg",
            "assets/tenants/chinmaya-vidyalaya/activities/activity2-demo-3.jpg",
            "assets/tenants/chinmaya-vidyalaya/activities/activity2-demo-4.jpg",
          ],
          captionLabel: "Demo Creation:",
          captionText:
            "Four creative variations generated with Adobe Express Generate Image — tap any tile to enlarge.",
        },
      },
      {
        title: "Activity 3: Animate a Character",
        skills: ["Public speaking", "Scriptwriting", "Confidence", "Digital storytelling"],
        instructions:
          "Pick a cartoon character and give it your voice! Write a short script, record it in your own voice, and watch your character speak. Keep it under 30 seconds, and speak slowly and clearly.",
        ideasHeading: "Script ideas (pick one or write your own):",
        ideas: [
          {
            title: "Save water",
            text: "\"Hello friends! I am Riya. Did you know that a running tap wastes many litres of water every minute? Always close the tap while brushing your teeth, and fix leaking taps at home. Every drop counts!\"",
          },
          {
            title: "Plant a tree",
            text: "\"Hi! I am Arjun. Last month I planted a small tree outside my house. Trees give us clean air, shade and a home for birds. This year, let's all plant one tree each!\"",
          },
          {
            title: "Healthy eating",
            text: "\"Hello everyone! I am Meera. I used to eat chips every day, but now I eat fruits and vegetables too. They give me energy to play and study. Try adding one fruit to your lunchbox today!\"",
          },
          {
            title: "Road safety",
            text: "\"Hi! I am Kabir. Before crossing the road, I always stop, look left, look right, and look left again. I use the zebra crossing and never run across. Stay safe on the road!\"",
          },
          {
            title: "My favourite book",
            text: "\"Hello! I am Sara, and I love reading. My favourite book is ___ because ___. Reading takes me to new places without leaving my room. What is your favourite book?\"",
          },
          {
            title: "Say no to plastic",
            text: "\"Hi friends! I am Aman. Plastic bags take hundreds of years to break down. I carry a cloth bag when I go shopping with my family. Will you do the same?\"",
          },
          {
            title: "Teacher's welcome (for teachers)",
            text: "\"Good morning, class! I am ___, your ___ teacher. This year we will learn, explore and create amazing things together. Remember, there are no silly questions. Let's have a great year!\"",
          },
          {
            title: "Introduce yourself",
            text: "\"Hello! My name is ___ and I study in Class ___. My favourite subject is ___. In my free time I love to ___. When I grow up, I want to be a ___!\"",
          },
        ],
        ctaLabel: "Animate Your Character on Adobe Express",
        ctaUrl:
          "https://express.adobe.com/home/tools/animate-from-audio?playlist=playlist%2Fexpress%2Fguided-activities&colorScheme=light",
        linkLabel: "Paste Your Activity 3: Animated Character Adobe Express Link *",
        linkPlaceholder: "https://new.express.adobe.com/...",
        demo: {
          type: "video",
          badge: "Demo Video",
          videoUrl: "assets/tenants/chinmaya-vidyalaya/activities/animateVideoA3.mp4",
          captionLabel: "Recording tip:",
          captionText:
            "Pick a character, record your chosen script under 30 seconds in your own voice, and speak slowly and clearly.",
        },
      },
    ],

    aimBanner: {
      enabled: true,
      heading: "To Explore more activities, Visit AIM",
      tag: "More Student Activities",
      subtitle: "AIM — Activity Implementation Plan Portal",
      buttonLabel: "Click Here",
      link: "https://aeskills.github.io/AIM/",
    },
  },
};
