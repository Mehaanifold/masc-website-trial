# MASC Website - Backend

The backend API powering the **Maths & Applied Sciences Club (MASC)** website, providing authentication, content management, event management, attendance, image storage, and administrative functionality.

Built with **Bun**, **Express 5**, **TypeScript**, **MongoDB (Mongoose)**, and **Supabase S3**.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| **Bun** | JavaScript runtime and fast package manager |
| **TypeScript** | Type-safe backend development |
| **Express 5** | HTTP server and REST API framework |
| **MongoDB** | Primary NoSQL document database |
| **Mongoose** | MongoDB object modeling and schema validation |
| **Supabase** | S3-compatible remote image and poster storage |
| **JWT (jsonwebtoken)** | Stateless authentication tokens |
| **bcryptjs** | Password hashing |
| **Zod** | Schema and request body validation |
| **Multer** | Multipart form-data and file upload handling |
| **json2csv** | Export attendance and registrations to CSV |
| **Pino & Morgan** | High-performance structured application and HTTP logging |
| **CORS** | Cross-Origin Resource Sharing with frontend credentials |
| **Cookie Parser** | Secure cookie handling for sessions |

---

## Architecture

```text
Client (Next.js 16 @ localhost:3000)
  │ (withCredentials: true)
  ▼
Express 5 API (@ localhost:8080)
  │
  ├── /auth          → Registration, login, check-auth, cookies
  ├── /blogs         → CRUD operations, slug queries, likes, blogOfTheMonth
  ├── /events        → CRUD operations, slug queries, registration, attendance, CSV export
  ├── /feedbacks     → Feedback submission and retrieval
  ├── /image-to-url  → Authenticated image upload to Supabase Storage
  ├── /teams         → Team JSON read/write
  └── /stats         → Event and user counts
       │
       ├── MongoDB Atlas (Database)
       └── Supabase S3 (Storage)
```

---

## Core Features & Schema Specifications

### 1. Authentication & Security
* JWT-based authentication stored in HTTP cookies (`jwt`).
* `GET /auth/check` validates the token and returns the current user session.
* Role-based access control protecting all `/admin/*` operations.
* Passwords securely hashed with `bcryptjs`.

### 2. Blog Management (`/blogs`)
* Blog `content` is stored as an HTML string from the frontend's Quill editor; it is not Markdown.
* Create requests require a title, content, description, author name, and banner URL. Zod validates request fields.
* KaTeX formulas are authored and rendered in the client. DOCX conversion and HTML sanitization also happen in the browser; there is no DOCX upload or conversion endpoint on the server.
* **Featured "Blog of the Month"**: The schema supports `blogOfMonth: boolean`. The `GET /blogs` endpoint returns both `blogs` and `blogOfTheMonth`, powering the featured gold showcase on the frontend.
* Interactive `POST /blogs/:slug/like` toggle with user ID tracking to prevent duplicate likes.

### 3. Event Management (`/events`)
* Event creation and management with the following schema fields:
  * `title`, `slug`, `banner`, `date`, `day`, `time`, `venue`
  * `speakers` (array of names/titles)
  * `description` (markdown supported)
  * `tags` (array of category tags)
  * `externalLinks` (array of name/link pairs)
  * `allowedYears`, `allowedDepartments`, `allowedDivisions` (eligibility filters)
  * `canRegister: boolean` (toggles student registration)
  * `isPublic: boolean` (controls visibility)
  * `registerdStudentsID` (array of enrolled student IDs)
  * `feedbackLink` (URL for post-event surveys)

### 4. Attendance & Data Export
* QR-based student ID scanning for event attendance verification.
* Export event attendee lists and registration data to CSV using `json2csv`.

### 5. Media & File Storage
* `POST /image-to-url` accepts multipart field `image` from authenticated admins/organizers, stores it in the configured Supabase bucket, and returns a public URL. Blog images use the `blogs/` object path.
* DOCX-embedded images are uploaded through this same endpoint during browser-side import. The original DOCX is not stored, but uploaded images persist even if the import is cancelled or the blog is later deleted; there is no automatic blog-image cleanup.
* The DOCX importer enforces a 10 MB limit in the client. The Multer image endpoint uses memory storage and does not currently configure an explicit file-size limit.

---

## Development

### Requirements
* [Bun](https://bun.sh/) (v1.0+)
* MongoDB instance (local or MongoDB Atlas connection string)
* Supabase project with storage bucket enabled

### Installation

```bash
cd server
bun install
```

### Development Server

```bash
bun run dev
```

Server starts on **`http://localhost:8080`**.

### Production Server

```bash
bun run start
```

---

## Environment Variables

Create a `.env` file in the `server/` directory:

```env
BUN_VERSION=1.4
PORT=8080
STATUS=DEV
CLIENT_URL=http://localhost:3000

# Authentication
JWT_SECRET=your_jwt_secret_key

# MongoDB Database
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/masc
MONOGO_USER=your_db_username
MONGO_PASS=your_db_password

# Supabase S3 Storage
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=your_supabase_service_role_key
```

---

## Integration with Frontend

* The Next.js frontend is configured to communicate with this backend via Axios (`baseURL: http://localhost:8080`, with credentials enabled).
* When developing without the backend running, the frontend includes offline fallbacks (`sampleBlogs.ts` and `sampleEvents.ts`) so UI components can be developed and styled independently.

---

## `MADE BY SHREE BAVACHIKAR`

> Hey, stranger. Keep going. You're doing better than you think.

[LinkedIn Profile](https://www.linkedin.com/in/shree-bavachikar-a16493375/)  
[GitHub Repositories](https://github.com/ssb-shree?tab=repositories)
