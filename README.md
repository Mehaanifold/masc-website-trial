# MASC Website — Maths & Applied Sciences Club, APSIT

A full-stack club platform for **MASC** at APSIT, handling blogs, events, team roster, attendance, member registration, and feedback.

```text
.
├── client/   # Next.js 16 frontend
└── server/   # Express 5 backend API
```

---

## Tech Stack

### Frontend (`/client`)

| Layer | Technology |
|---|---|
| Framework | Next.js 16.3 (App Router) |
| Language | TypeScript 5 |
| UI | React 19 |
| Styling | Tailwind CSS v4 |
| Animation | Motion (Framer Motion) v13, GSAP v3 |
| State | Zustand v5 |
| HTTP | Axios |
| Rich Text | React Quill New |
| Fonts | Orbitron (Google Fonts via `next/font`), TimesNR (self-hosted `.ttf`) |
| Smooth Scroll | Lenis (`@studio-freight/lenis`) |

### Backend (`/server`)

| Layer | Technology |
|---|---|
| Runtime | Bun |
| Framework | Express 5 |
| Language | TypeScript 5 |
| Database | MongoDB via Mongoose 8 |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` |
| File Storage | Supabase Storage |
| Validation | Zod |
| Logging | Morgan + Pino |
| Excel Export | ExcelJS |

---

## Project Structure

### Client routes (`client/src/app/`)

| Route | Description |
|---|---|
| `/` | Home — Hero, About, Marquee, Team, Events, Blogs |
| `/blogs` | All blogs listing |
| `/blogs/[slug]` | Single blog post |
| `/blogs/[slug]/create` | Create blog (admin/organizer) |
| `/blogs/[slug]/update` | Update blog (admin/organizer) |
| `/events` | All events listing |
| `/events/[slug]` | Single event details + registration |
| `/events/[slug]/attendance` | Mark attendance (admin/organizer) |
| `/events/[slug]/update` | Update event (admin/organizer) |
| `/events/[slug]/feedback` | Submit event feedback |
| `/events/create` | Create event (admin/organizer) |
| `/latest/blog` | Redirect to latest blog |
| `/latest/event` | Redirect to latest event |
| `/login` | Login |
| `/register` | Student registration |
| `/profile` | User profile |
| `/profile/edit` | Edit profile |
| `/admin` | Admin dashboard |
| `/admin/blogs` | Manage blogs |
| `/admin/events` | Manage events |
| `/admin/team` | Manage team roster |
| `/admin/img-to-url` | Upload image → get public URL |
| `/admin/url-to-qr` | Generate QR code from URL |
| `/admin/nav` | Admin navigation |
| `/admin/hero-sky` | Set or remove the featured night-sky date (admin only) |
| `/admin/update-student-details` | Update student role/info |

### Server API (`server/src/`)

| Path | Description |
|---|---|
| `routes/auth.routes.ts` | Auth — register, login, check, find user, search, update role |
| `routes/event.routes.ts` | Events — CRUD, registration, attendance, stats |
| `routes/blog.routes.ts` | Blogs — CRUD, likes, blog of the month |
| `routes/feedback.routes.ts` | Feedback — submit, export as CSV |
| `controllers/` | Business logic for each route group |
| `models/` | Mongoose schemas: User, Event, Blog, Attendance, Registration, Feedback |
| `middlewares/auth.middleware.ts` | JWT auth guard (`checkAuth`) |
| `utils/supabse.ts` | Supabase Storage — image upload via Multer |
| `utils/teams.ts` | Supabase Storage — team JSON read/write |
| `utils/roles.ts` | Role helpers: `isAdmin`, `isOrganizor` |

### API Endpoints summary

**Auth** — `POST /auth/register`, `POST /auth/login`, `GET /auth/check`, `GET /auth/find/:moodleID`, `GET /auth/search`, `PATCH /auth/update`, `PATCH /auth/update-role`, `GET /auth/find-members`

**Events** — `GET /events`, `GET /events/latest`, `GET /events/:slug`, `POST /events`, `PATCH /events/:eventID`, `DELETE /events/:slug`, `POST /events/register`, `POST /events/attended`, `GET /events/:eventID/register`, `GET /events/:eventID/attended`, `GET /events/:eventID/attendance-preview`, `GET /events/:slug/stat`

**Blogs** — `GET /blogs`, `GET /blogs/blogs-of-month`, `GET /blogs/latest`, `GET /blogs/:slug`, `POST /blogs`, `PATCH /blogs/:slug`, `DELETE /blogs/:slug`, `POST /blogs/:slug/like`, `POST /blogs/:slug/blog-of-month`

**Feedback** — `POST /feedbacks`, `GET /feedbacks/:eventID`

**Misc** — `GET /stats`, `POST /image-to-url`, `GET /teams`, `PUT /teams`

**Hero sky** — `GET /hero-sky` returns the featured date, and `PUT /hero-sky` lets admins set or clear it.

---

## User Roles

| Role | Permissions |
|---|---|
| `USER` | Register for events, like blogs, submit feedback |
| `ORGANIZOR` | All of USER + create/update events & blogs, mark attendance, export feedback, upload images, manage team |
| `ADMIN` | All of ORGANIZOR + update user roles, delete content |

Departments: `DS`, `AIML`, `IT`, `COMP`, `CIVIL`, `MECH`  
Years: `FE`, `SE`, `TE`, `BE`

---

## Key Features

- **Animated hero** — Interactive telescope SVG pivots smoothly across `[-198°, +18°]` to track pointer/touch input, run an idle sky scan, and spotlight hovered navbar links. The dark-mode telescope casts a beam over the sky chart. Letters `M A S C` use a self-hosted Times New Roman web font (`times.ttf`) for consistent rendering across devices.
- **Dark Mode — Thane Night Sky** — A 360° panorama of the sky over Thane (19.2183° N, 72.9781° E) at 21:00 IST. Visitors can pan through 360° of azimuth and from the horizon to the zenith by dragging, swiping, or using the arrow keys, and switch between Tonight and the date configured in **Admin Navigation → Featured Night Sky**. The chart includes bright stars at their catalog positions, the Moon and naked-eye planets when above the horizon, and four Messier objects. Major constellations are connected at their catalogued star positions. Star positions, magnitudes, B−V color indices, and proper motions are from the [NASA HEASARC Bright Star Catalog](https://heasarc.gsfc.nasa.gov/W3Browse/star-catalog/bsc5p.html). [Astronomy Engine](https://github.com/cosinekitty/astronomy/tree/master/source/js) handles observer coordinates and solar-system positions. Deep-sky coordinates are from the [SEDS Messier catalog](https://messier.lamost.org/seds/seds.org/messier/en/data.html).
- **Light Mode — Particle Life** — Four particle colors chase, repel, and curl around their neighbors behind the MASC wordmark. The telescope beam highlights and pulls nearby particles toward its center. Click or tap the background to scatter particles. The browser runs the simulation on a 2D canvas and shows a still frame for reduced motion.
- **Blog of the Month** — Gold-accented featured blog card with dedicated design tokens.
- **Rich-text blog authoring** — Admins and organizers can add KaTeX formulas or import a `.docx` (up to 10 MB) into the editor for review before publishing. The importer keeps common text formatting, links, images, and basic tables; merged cells are flattened. The form reports missing required fields before publishing.
- **Blog image storage** — Embedded DOCX images are uploaded to Supabase Storage during import; the original DOCX is not saved. Uploaded images are not automatically removed if an import is cancelled or a blog is deleted, so unused objects may need manual cleanup.
- **Event system** — Registration with year/department/division filters, attendance marking, feedback collection, and Excel export.
- **Image hosting** — Admins upload images directly to Supabase Storage from the admin panel.
- **Team management** — Team roster stored as a JSON file in Supabase Storage, editable from the admin panel.
- **Social share** — Blogs have a share modal with Open Graph preview.
- **QR code tool** — Admin utility to generate QR codes from URLs.
- **Target cursor** — Custom square-bracket cursor `[ · ]` with hover bounding-box framing; auto-disabled on touch devices.
- **Light/Dark theme** — Dual-mode editorial lab paper (Light) & deep-space observatory (Dark) theme toggle with per-team accent palette overrides on the Team page.
- **Birthday Easter Egg** — `MascBirthdayEasterEgg.tsx` with math symbol burst, console message, and telescope aperture sparkles, isolated in a React Error Boundary.
- **SEO** — `sitemap.ts`, `robots.ts`, Open Graph and Twitter Card metadata, JSON-LD structured data.

---

## Getting Started

### Prerequisites

- Node.js 18+ or [Bun](https://bun.sh/)
- A MongoDB instance
- A Supabase project with a storage bucket

### Client

```bash
cd client
npm install   # or: bun install
npm run dev
```

Runs on `http://localhost:3000`.

**Environment variables** (`client/.env.local`):
```env
NEXT_PUBLIC_BACKENDURL=http://localhost:8080
NEXT_PUBLIC_CLIENT_URL=http://localhost:3000
```

### Server

```bash
cd server
bun install
bun run dev
```

Runs on `http://localhost:8080`.

**Environment variables** (`server/.env`):
```env
PORT=8080
STATUS=DEV
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:3000
SUPABASE_URL=your_supabase_url
SUPABASE_SECRET_KEY=your_supabase_service_role_key
SUPABASE_BUCKET_NAME=masc
```

### Seed accounts (development)

| Role | Moodle ID | Password |
|---|---|---|
| Admin | `10000001` | `password123` |
| Organizer | `20000002` | `password123` |
| Student | `30000003` | `password123` |

---

## `MADE BY SHREE BAVACHIKAR`

> _Hey, stranger. Keep going. You're doing better than you think._

[GitHub](https://github.com/ssb-shree?tab=repositories) · [LinkedIn](https://www.linkedin.com/in/shree-bavachikar-a16493375/)
