# White-Label Education Portal — Adobe Express for Education

A reusable, zero-build-step, config-driven single-page web application (vanilla HTML + CSS + ES modules) ready to host on GitHub Pages. Deploy branded portals for any state, district, school network, or organisation by creating **one tenant config file** and dropping your brand assets into `/assets/tenants/<slug>/`.

---

## Folder Structure

```text
/
├── index.html
├── manifest.webmanifest
├── sw.js                         # App-shell cache only (never caches credentials)
├── config/
│   ├── active.js                 # Selects the default tenant slug
│   └── tenants/
│       ├── _template.js          # Fully documented starter template
│       └── sample.js             # Default neutral sample tenant
├── css/
│   ├── theme.css                 # All design tokens as CSS custom properties
│   ├── components.css            # Buttons, badges, cards, modals, toasts, combobox, QR
│   └── app.css                   # Shell, navbar, drawer, bottom tab bar, views, breakpoints
├── js/
│   ├── main.js                   # Bootstraps config, footer, router, and service worker
│   ├── config-loader.js          # Loads tenant, applies theme/meta/manifest/GA4
│   ├── router.js                 # Hash router with automatic disabled-route redirects & 404
│   ├── components/               # Navbar, Footer, Modal, VideoPlayer, ContentCard, AppDownload, SearchableSelect, Toast, Skeleton
│   ├── services/                 # credentialsService.js + adapters/mockAdapter.js & sheetsAdapter.js
│   ├── utils/                    # dom.js, icons.js, brand.js, clipboard.js
│   └── views/                    # studentHome, studentLogin, studentActivities, appDownload, educatorHome, educatorLogin, educatorCpd, notFound
├── data/
│   └── mock/                     # Neutral mock fixtures (schools, classes, students, credentials)
└── assets/
    ├── shared/                   # Shared ambient backdrop & generic fallback placeholders
    └── tenants/
        └── sample/               # Tenant-specific logo, favicon, OG image, thumbnails, QR codes
```

---

## Step-by-Step Deployment Guide

### 1. Create a New Deployment From `_template.js`

1. Duplicate `config/tenants/_template.js` and rename it using a lowercase slug (letters, numbers, hyphens, or underscores), e.g.:
   `config/tenants/acme-schools.js`
2. Edit `brand` (`appName`, `shortName`, `tagline`, `regionName`, `footerText`, optional `supportEmail` / `supportPhone`), `student`, `educator`, and `loginSteps`.
   - Tip: Including `" X "` in `brand.appName` (for example `"Acme Schools X Adobe Express for Education"`) automatically accents the `X` in your primary brand colour.
3. Point `config/active.js` to your new slug:
   ```js
   export const ACTIVE_TENANT = "acme-schools";
   ```
4. **Live preview without changing `active.js`:** Append `?tenant=acme-schools` to the URL (e.g. `http://localhost:8080/?tenant=acme-schools`). If an unknown tenant slug is requested, the app logs a console warning and safely falls back to `sample`.

---

### 2. Add Brand Assets Under `/assets/tenants/<slug>/`

Create `/assets/tenants/<slug>/` and place only tenant-specific media there:

| Asset | Config Field | Recommended Spec |
| --- | --- | --- |
| Logo | `brand.logo` | Square SVG or PNG (`192×192`+) |
| Favicon & App Icon | `brand.favicon` | SVG or PNG (`192×192` or `512×512`) |
| Social Preview | `brand.ogImage` | `1200×630` PNG/JPG/SVG |
| Hero Illustration | `brand.heroVisual` | Transparent SVG or PNG (~`420×420`) |
| Ambient Backdrop (optional) | `brand.bgImage` | Soft wide image/SVG (or `""` for plain background) |
| Video Posters (optional) | `videos.*.poster` | `16:9` (`800×450` or `1280×720`) |
| Portal Thumbnails | `portals.*[].thumbnail` | `16:9` (`640×360`+) |
| Android & iOS QR Codes | `appDownload.*.qrAndroid` / `qrIos` | Square PNG or SVG (`300×300`+) |

Update the relative asset paths inside `config/tenants/<slug>.js` to point to `assets/tenants/<slug>/...`.

---

### 3. Switch Sections & Navigation Items On/Off

Edit `sections` in your tenant file:

```js
sections: {
  student: {
    enabled: true,
    label: "Student",
    nav: {
      login:      { enabled: true,  label: "How to Login",       shortLabel: "Login" },
      activities: { enabled: true,  label: "Student Activities", shortLabel: "Activities" },
      app:        { enabled: false, label: "Download the App",   shortLabel: "Get App" },
    },
  },
  educator: {
    enabled: false, // Hides Educator switcher, drawer group, and redirects #/educator/*
    label: "Educator",
    nav: {
      login: { enabled: true, label: "Teacher Login",          shortLabel: "Login" },
      cpd:   { enabled: true, label: "Teacher Training / CPD", shortLabel: "Training" },
      app:   { enabled: true, label: "Download the App",       shortLabel: "Get App" },
    },
  },
}
```

- Desktop navbar, home quick-action cards, mobile drawer, mobile bottom tab bar, and router update automatically.
- Navigating directly to a disabled route redirects to the first enabled route.
- Setting `credentials.enabled: false` hides the credential lookup widget on `#/student/login` while keeping the tutorial video and numbered login steps.

---

### 4. Add Portal Cards, Videos, QR Codes & Store Links

#### Portal Cards (`portals.studentActivities` and `portals.educatorCpd`)
Add as many objects as needed — the grid adapts automatically (`1`, `2`, or `3` columns on desktop) and preserves query strings on external links:

```js
portals: {
  studentActivities: [
    {
      title: "Design a School Magazine Cover",
      description: "Combine photography, icons, and typography in Adobe Express.",
      thumbnail: "assets/tenants/acme-schools/activity-magazine.png",
      link: "https://new.express.adobe.com/?campaign=acme&grade=8",
      buttonLabel: "Start Activity",
      badge: "New",          // optional
      badgeTone: "blue",     // "red" | "blue" | "teal" | "amber"
      tags: ["Typography", "Layout"], // optional
    },
  ],
  educatorCpd: [ /* same card shape */ ],
}
```

#### Videos (`videos`)
Each key (`studentLogin`, `studentApp`, `educatorLogin`, `educatorCpd`, `educatorApp`) accepts either a plain string URL or an object `{ url, title, subtitle, poster, badge }`:

- **Empty `""`**: Displays the built-in *"Tutorial video coming soon"* slot.
- **YouTube** (`youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...`): Auto-embeds via `youtube-nocookie.com` with `loading="lazy"`. If `poster` is set, displays a click-to-play facade first.
- **Google Drive** (`drive.google.com/file/d/<FILE_ID>/view`): Auto-embeds via `/preview`.
- **Direct MP4 / WebM / Ogg**: Renders a native responsive HTML5 `<video controls playsinline>`.

#### App Download (`appDownload.student` and `appDownload.educator`)
Configure `playStoreUrl`, `appStoreUrl`, `qrAndroid`, `qrIos`, `loginHelpText`, and `loginHelpVideo`. Tapping either QR tile opens a focus-trapped zoom modal with a fallback store button.

---

### 5. Change Theme Colours Safely

Keep `theme: {}` empty to preserve the exact reference appearance. To rebrand a tenant without editing CSS, pass overrides in `tenant.theme`:

```js
theme: {
  primary: "#0f766e",        // Primary buttons, active tab, red X highlight
  primaryHover: "#0d9488",
  primaryDeep: "#115e59",
  accent: "#2563eb",         // Pill badges, focus glow, step indicators
  accentHover: "#1d4ed8",
  bgMain: "#f8fafc",
  surface: "#ffffff",
  radiusMd: "12px",
  fontHeading: "'Inter', sans-serif",
  fontBody: "'Inter', sans-serif",
  themeColor: "#ffffff",     // Mobile browser address bar / PWA theme colour
}
```

> **Contrast tip:** Choose a `primary` colour with at least a **4.5:1** contrast ratio against white (`#ffffff`), since white text is rendered on primary buttons and the active Student/Educator switch pill. You can also pass any raw CSS custom property from `css/theme.css` (e.g. `"--radius-xl": "20px"`).

---

### 6. Connect Real Student Data

The UI never talks to a database or spreadsheet directly — all lookups go through `js/services/credentialsService.js`.

#### Mock Adapter JSON Shapes (`data/mock/`)

1. **`schools.json`**
   ```json
   [{ "id": "sch-001", "name": "Oakridge Public School", "code": "SCH-1001", "district": "North Zone" }]
   ```
2. **`classes.json`**
   ```json
   [{ "id": "sch-001-6a", "schoolId": "sch-001", "grade": "Class 6", "section": "A", "label": "Class 6 - Section A", "studentCount": 8 }]
   ```
3. **`students.json`** *(MUST NOT contain passwords or login IDs)*
   ```json
   [{ "id": "stu-1-6a-101", "schoolId": "sch-001", "classId": "sch-001-6a", "name": "Aarav Mehta", "rollNumber": "101", "grade": "Class 6", "section": "A" }]
   ```
4. **`credentials.json`** *(fetched on demand only with `cache: "no-store"`)*
   ```json
   {
     "stu-1-6a-101": { "studentId": "aarav.mehta1101@sample-edu.org", "password": "AE#16A-101!" }
   }
   ```

#### Google Sheets / Apps Script Setup (`sheetsAdapter.js`)

Create a Google Sheet with four tabs and these exact columns:

- **`Schools` tab**: `id` | `name` | `code` | `district`
- **`Classes` tab**: `id` | `schoolId` | `grade` | `section` | `label` | `studentCount`
- **`Students` tab**: `id` | `schoolId` | `classId` | `name` | `rollNumber` | `grade` | `section`
- **`Credentials` tab**: `id` (matches `Students.id`) | `studentId` | `password`

Deploy an Apps Script Web App handling `?action=schools|classes|students|credentials` (see `js/services/adapters/sheetsAdapter.js` for the exact request/response contract and TODO checklist), then update your tenant config:

```js
credentials: {
  enabled: true,
  dataSource: "sheets",
  sheetsEndpoint: "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec",
  rateLimit: { max: 10, windowMinutes: 5 },
  privacyNote: "Passwords remain masked until revealed and are never cached offline.",
}
```

---

### 7. Deploy to GitHub Pages

Because all imports and assets use relative paths (`./`) and hash routing (`#/...`), the app works cleanly at both a root domain (`https://org.github.io/`) and a repository subpath (`https://org.github.io/portal-name/`).

#### Option A — One Repository per Tenant (Recommended for independent branding & URLs)
1. Push this folder to a dedicated GitHub repository (e.g. `acme-adobe-express`).
2. Add `/config/tenants/acme.js` and `/assets/tenants/acme/`.
3. Set `export const ACTIVE_TENANT = "acme";` in `config/active.js`.
4. Enable **Settings → Pages → Deploy from branch (`main` / `/root`)**.

#### Option B — Single Shared Repository for Multiple Tenants (`?tenant=<slug>`)
1. Add multiple tenant files under `config/tenants/<slug>.js` and assets under `assets/tenants/<slug>/`.
2. Keep `ACTIVE_TENANT = "sample"` (or your primary deployment) in `config/active.js`.
3. Share tenant-specific URLs such as:
   - `https://<org>.github.io/<repo>/?tenant=north-district#/student`
   - `https://<org>.github.io/<repo>/?tenant=south-district#/student`

#### Running Locally
Because ES modules (`type="module"`) require HTTP(S) rather than `file://`, serve the folder with any static server:

```bash
# Python 3
python -m http.server 8080

# Or Node.js
npx serve .
```

Then open `http://localhost:8080/`.
