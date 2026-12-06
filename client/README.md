# MASC Website - Frontend

A modern, responsive club management and public-facing platform built with **Next.js 16**, **React 19**, and **TypeScript**.

The platform provides public access to club blogs, upcoming workshops, team rosters, and events, while giving authorized administrators tools to manage content, users, attendance, and event engagement.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| **Next.js 16** (Turbopack) | Application framework (App Router) |
| **React 19** | UI development & hooks |
| **TypeScript** | Strict type-safety across components and state |
| **Bun / npm** | Package management and script execution |
| **Zustand** | Lightweight global client state management |
| **Axios** | HTTP client for backend REST communication |
| **ReactQuill New (Quill 2)** | Rich-text blog editor |
| **KaTeX** | Blog formula authoring and rendering |
| **Mammoth + DOMPurify** | Browser-side DOCX conversion and HTML sanitization |
| **Tailwind CSS v4** | CSS variables, responsive utilities, and animations |
| **Motion (Framer Motion)** | Fluid layout and spring animations |
| **Canvas API** | Device-pixel-ratio scaled cosmic starfield & interactive telescope |
| **Supabase S3** | Remote media and image asset storage |

---

## Design System & Creative Refinements

### 1. Per-Team Dynamic Accent System
* Configurable `--accent` CSS variable system with base site accent in rich red:
  * **Dark Mode**: `#E5383B` (hover `#FF5A5F`, box-shadow `0 0 14px rgba(229,56,59,0.45)`).
  * **Light Mode**: `#C62828` (completely flat with no shadows or glows).
* The **Team Section** applies dynamic team accents via `[data-team="<team-name>"]`:
  * **Founders**: `#E8B84B` (Gold)
  * **Core**: `#86B4E6` (Ice Blue)
  * **Research**: `#4FB59A` (Aurora Teal)
  * **Development**: `#86B4E6` (Ice Blue)
  * **Management**: `#8B7BD8` (Twilight Violet)
  * **Documentation**: `#A8BF6A` (Lichen Green)
  * **Media**: `#D9709C` (Nebula Rose)
  * **Design**: `#B98BD6` (Orchid)
  * **Publicity**: `#F0A27B` (Dawn Apricot)
* **Automated Light-Mode Darkening**: Light Mode automatically darkens each accent via `color-mix(in srgb, var(--accent) 65%, black)` to maintain strict **WCAG AA** contrast (>4.5:1).
* **Team Cards**: Default neutral thin border (`rgba(255,255,255,0.12)` dark / `rgba(0,0,0,0.15)` light). On hover: `translateY(-4px)`, border switches to `var(--accent)`, role label switches to `var(--accent)`, and photo transitions from subtle desaturation to full color (250ms ease).

### 2. Interactive Target Cursor & Element Framing
* Located in `src/components/TargetCursor.tsx`.
* Classic square bracket cursor `[ · ]` with 4 animated corners and a center crosshair dot.
* **Theme-Aware**: Renders white on Dark Mode; solid black on Light Mode.
* **Element Box-Framing**: Hovering over elements with `.cursor-target` or buttons/links smoothly expands the 4 brackets to frame the hovered element's exact bounding rectangle.
* **Leak Prevention**: Uses `.custom-cursor-active * { cursor: none !important; }` to prevent native cursor flickering.
* Automatically disabled on touch screens via pointer media queries.

### 3. High-DPI Cosmic Starfield & Telescope Easter Egg
* Located in `src/components/root/hero/CosmicStarfield.tsx`.
* Sized with `window.devicePixelRatio` and `ctx.scale(dpr, dpr)` for sharp rendering across high-DPI and scaled Windows displays.
* **Telescope Ray Tracing**: The optical tube in `MascTelescopeLogo.tsx` smoothly tracks cursor movement across the celestial hemisphere. The canvas projects a soft volumetric starlight cone and ray guide from the telescope optic, illuminating stars with soft halos and cross flares.
* **Minimalist "M" Constellation**: When the telescope is resting or aimed toward its default angle (upper-left, ~-142°), 5 stars gently illuminate and connect via a faint dashed line forming the letter **"M"** (for MASC).

### 4. "Blog of the Month" Gold Feature Tokens
* Located in `src/components/blogs/FeaturedBlogCard.tsx` and `src/app/blogs/page.tsx`.
* Uses dedicated gold feature tokens:
  * **Dark Mode**: Tint `rgba(232,184,75,0.06)`, lines `rgba(232,184,75,0.3)`, text `#E8B84B`, faint border glow.
  * **Light Mode**: Background `#F8F1DF`, lines `rgba(138,98,18,0.35)`, text `#8A6212` (**WCAG AA** compliant at 5.6:1 contrast ratio), flat with no glow.
* Includes tracked uppercase heading strip, `"★ FEATURED"` badge, `translateY(-4px)` hover lift, and gold border transition.
* Links strictly preserve the base red accent, keeping gold reserved for featured branding.
* Graceful empty state: cleanly hides if no blog is featured.

### 5. Typography Standards
* **Headings, Nav, Buttons, Labels, Tabs**: Signature display font **Orbitron** (`font-display`).
* **Body Paragraphs**: Clean, readable **Inter** (`font-body`) at comfortable line-height (~1.65) and 65ch max-width in sentence case.
* **Wordmark**: Classic serif (`Times New Roman`) preserved exclusively for the centerpiece `M A S C` hero logo.

### 6. Offline-Resilient Sample Data
* Ships with built-in sample data in `src/lib/sampleBlogs.ts` and `src/lib/sampleEvents.ts`:
  * Featured Blog: *"The Geometry of Space-Time: From Non-Euclidean Metrics to General Relativity"*
  * Event: *"How AI Solves a Rubik's Cube"* with local poster artwork (`/images/events/ai-rubiks-cube.jpg`).
* **Graceful Fallback**: If the Express backend on port 8080 is unreachable during local frontend testing, pages seamlessly display sample data instead of crashing or sticking on permanent loading spinners.
* Fixed event card button truncation in `src/app/events/page.tsx` using `flex-1 min-h-0` for poster images and `shrink-0` for buttons.

### 7. Social Media & Instagram Story Card Generator
* Located in `src/components/blogs/SocialShareModal.tsx`.
* Generates aesthetic social cards in two formats: **9:16 Vertical Story** (Instagram Story, WhatsApp Status) and **1:1 Square Post** (LinkedIn, X/Twitter).
* **Two Visual Editions**:
  * **Special "Blog of the Month" Luxury Gold Edition**: Exclusive gold border framing, `★ BLOG OF THE MONTH` badge, ambient starlight radial glow, and gold-trimmed QR code frame.
  * **Standard MASC Sci-Fi Midnight Edition**: Sci-fi corner brackets, red accent highlights, and mathematical constant watermarks.
* **Direct Redirection & Scannable QR**:
  * Includes an aesthetic QR code generated with `react-qr-code` pointing directly to the live blog URL.
  * Features a replica Instagram Story **Link Sticker** callout zone (`🔗 masc-apsit.vercel.app/blogs/[slug]`) so viewers can click directly to the article.
* **Instant Export**:
  * **Download Story PNG**: Uses `html-to-image` and `downloadjs` at 3x pixel ratio for high-resolution 1080x1920 exports.
  * **Native Web Share**: Triggered via `navigator.share` on mobile devices.
  * **One-Click Link Copying**: With toast notifications.

---

## Routes

### Public Pages

| Route | Description |
|---|---|
| `/` | Hero section, interactive starfield, About, Marquee, Team tabs, Upcoming Events, and Blog feed |
| `/blogs` | Blog catalogue with the restyled "Blog of the Month" featured card |
| `/blogs/[slug]` | Individual blog article reader with rich HTML and KaTeX formula rendering |
| `/events` | Grid of upcoming and past club events and workshops with `Check Out` action |
| `/events/[slug]` | Detailed event page with poster, speakers, venue, date, time, and registration |
| `/login` | Member authentication |
| `/register` | New member registration |

### Admin Pages (Protected)

| Route | Description |
|---|---|
| `/admin/nav` | Admin dashboard navigation |
| `/admin/team` | Member privilege and admin role management |
| `/admin/blogs` | Create, edit, and delete club blogs |
| `/admin/events` | Create, edit, and delete events |
| `/admin/img-to-url` | Upload images to Supabase S3 storage |
| `/admin/url-to-qr` | QR code generation utility |
| `/admin/update-student-details` | Student password and profile reset tool |

---

## Blog Authoring & DOCX Import

- Admins and organizers can create and edit blogs with the Quill rich-text editor, including KaTeX formulas.
- The **Import .docx** action converts documents in the browser with Mammoth and loads the sanitized HTML into the editor for review. It does not publish automatically; required blog fields are checked when the form is submitted.
- DOCX imports are limited to 10 MB. Common text formatting, links, uploaded images, and basic tables are retained; unsupported elements are stripped, and merged table cells are flattened.
- The original DOCX is not stored. Embedded images are uploaded individually to Supabase Storage during import, before publication. Cancelling an import or deleting a blog does not automatically remove those image files.

---

## Development

### Prerequisites
- Node.js 18+ or [Bun](https://bun.sh/)
- npm or bun

### Installation

```bash
cd client
npm install
```

### Run Development Server

```bash
npm run dev
# or
bun dev
```

Visit **`http://localhost:3000`** in your browser.

### Production Build

```bash
npm run build
```

Runs Next.js Turbopack build, TypeScript type checks, and static page generation.

### Start Production Server

```bash
npm start
```

---

## Environment Variables

Create a `.env` or `.env.local` file in the `client/` directory:

```env
NEXT_PUBLIC_STATUS=DEV
NEXT_PUBLIC_BACKENDURL=http://localhost:8080
NEXT_PUBLIC_CLIENT_URL=http://localhost:3000
```

---

## `MADE BY SHREE BAVACHIKAR`

> Hey, stranger. Keep going. You're doing better than you think.

[LinkedIn Profile](https://www.linkedin.com/in/shree-bavachikar-a16493375/)  
[GitHub Repositories](https://github.com/ssb-shree?tab=repositories)
