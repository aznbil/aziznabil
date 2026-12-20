# [aziznabil](https://aziznabil.vercel.app/)

A minimal, single-author personal blog built with **Markdown in Git** as the source of truth for posts, **Keystatic** for browser-based authoring, and **Supabase** strictly for moderated reader comments — designed to run on `$0/month` free-tier infrastructure.

[![Astro](https://img.shields.io/badge/Astro-FF5D01?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Keystatic](https://img.shields.io/badge/Keystatic-18181B?style=for-the-badge&logo=markdown&logoColor=white)](https://keystatic.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

---

## Features

- **Portable Content:** Posts and pages live as Markdown/YAML files in `src/content/` — zero database lock-in for articles.
- **Browser CMS (`/keystatic`):** Write posts, edit `/about` (including the interactive terminal widget), and manage site settings (hero copy, avatar, social links) directly from Keystatic.
- **Dark-Mode First:** Unconditional dark theme default (`#1E1F22` canvas, `#5865F2` accent) with an opt-in light mode toggle persisted in `localStorage`.
- **Instant Client-Side Search:** Filter published posts by title, tag, or description with zero backend overhead.
- **Multilingual Posts & Taxonomy:** Supports posts in `en`, `id`, `ja`, `nl`, and `es` with dedicated `/tags/[tag]` and `/languages/[lang]` archives.
- **Moderated Comments (`/admin/comments`):**
  - Readers can comment without creating an account.
  - Submissions enter as `pending` behind honeypot, render-delay, Zod validation, and Postgres-backed SHA-256 IP-hash rate limiting.
  - Approved comments are baked into static HTML at build time; moderation actions trigger a Vercel Deploy Hook rebuild.
- **SEO & Syndication:** Auto-generated `/rss.xml`, `/sitemap-index.xml`, canonical tags, and Open Graph / Twitter metadata. Drafts (`draft: true`) are strictly excluded from all public surfaces.

---

## Tech Stack

| Layer         | Technology                                                                       | Role                                              |
| ------------- | -------------------------------------------------------------------------------- | ------------------------------------------------- |
| **Framework** | [Astro](https://astro.build/) (`output: 'static'` + `@astrojs/vercel`)           | Static-first rendering with dynamic server routes |
| **Language**  | [TypeScript](https://www.typescriptlang.org/) (strict) + [Zod](https://zod.dev/) | Type safety and schema validation                 |
| **CMS**       | [Keystatic](https://keystatic.com/) (Local & GitHub mode)                        | Visual Markdown & settings management             |
| **Database**  | [Supabase](https://supabase.com/) (Postgres + RLS)                               | Comment storage & moderation queue only           |
| **Media**     | [Cloudinary](https://cloudinary.com/)                                            | Responsive `srcset` image delivery                |
| **Hosting**   | [Vercel Hobby](https://vercel.com/)                                              | Static hosting + serverless API/admin routes      |

---

## Project Structure

```text
├── .github/workflows/
│   └── supabase-keepalive.yml      # Scheduled 5-day ping to keep free-tier DB active
├── public/
│   ├── favicon.svg
│   └── robots.txt
├── src/
│   ├── components/                 # Astro UI & island components
│   ├── content/
│   │   ├── pages/about.md          # Editable /about page content
│   │   ├── posts/                  # Blog posts (Markdown)
│   │   └── settings/site.yaml      # Hero copy, avatar, social links
│   ├── layouts/BaseLayout.astro
│   ├── lib/                        # Auth, Cloudinary, posts, rate-limit, Supabase helpers
│   ├── pages/
│   │   ├── admin/comments.astro    # GitHub OAuth protected moderation dashboard
│   │   ├── api/comments.ts         # Server-side comment submission endpoint
│   │   ├── languages/[lang].astro
│   │   ├── posts/[slug].astro
│   │   ├── tags/[tag].astro
│   │   ├── index.astro
│   │   ├── about.astro
│   │   ├── privacy.astro
│   │   ├── rss.xml.ts
│   │   └── sitemap-index.xml.ts
│   ├── styles/global.css
│   └── content.config.ts           # Astro content collections + Zod schemas
├── supabase/migrations/
│   └── 0001_comments.sql           # Table, RLS policies, and column-level GRANTs
├── astro.config.mjs
├── keystatic.config.ts
└── .env.example
```

---

## Getting Started

### Prerequisites

- **Node.js** LTS (`>= 20`)
- **pnpm** (`>= 9`)

### Local Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Copy environment template (optional for local static browsing & Keystatic)
cp .env.example .env

# 3. Start development server at http://localhost:4321
pnpm dev
```

### Available Scripts

| Command        | Description                                                |
| -------------- | ---------------------------------------------------------- |
| `pnpm dev`     | Start local development server (`localhost:4321`)          |
| `pnpm build`   | Build production output for Vercel                         |
| `pnpm preview` | Preview production build locally                           |
| `pnpm check`   | Run `astro check` (TypeScript + content schema validation) |
| `pnpm lint`    | Check formatting with Prettier                             |
| `pnpm format`  | Format codebase with Prettier                              |

---

## Security & Privacy Design

- **Column-Level Privacy:** `REVOKE ALL` from `anon` on `public.comments` with `GRANT SELECT (id, post_slug, name, body, created_at)` — `email` and `ip_hash` are never exposed to public queries or rendered in HTML.
- **Server-Only Writes:** All comment inserts and moderation mutations run server-side via the Supabase `service_role` key.
- **XSS Prevention:** Comment bodies are rendered as escaped plain text (`{comment.body}`), never injected as raw HTML.
- **Admin Protection:** `/admin/comments` verifies Keystatic's GitHub OAuth token against `ADMIN_GITHUB_USER` and validates request origin on `POST` actions.

---

## Deployment Checklist

1. **Supabase:** Create a free project and execute [`supabase/migrations/0001_comments.sql`](supabase/migrations/0001_comments.sql) in the SQL Editor.
2. **Cloudinary:** Create a free account and note your `PUBLIC_CLOUDINARY_CLOUD_NAME`.
3. **GitHub OAuth App:** Register an OAuth App for Keystatic GitHub mode and set `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, and `ADMIN_GITHUB_USER`.
4. **Vercel:** Import this repository, configure all environment variables listed in [`.env.example`](.env.example), and create a Deploy Hook for `VERCEL_DEPLOY_HOOK_URL`.

---

## Bug Reports & Contact

Found a bug or issue? Please report it via email to **[surboy95@gmail.com](mailto:surboy95@gmail.com)** (or open an issue in this repository) with a brief description and steps to reproduce.
