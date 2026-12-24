<div align="center">

# Souptik Sarkar — Developer Portfolio

A data-driven personal portfolio built with **Next.js 15**: a home page with a working terminal, project case studies, light and dark themes, and an admin portal where all content is edited. Content lives in Firebase Realtime Database.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

**[Live Demo →](https://souptik-sarkar-portfolio.netlify.app/)**

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Running Locally](#running-locally)
- [Content](#content)
  - [Admin portal](#admin-portal)
  - [Database layout](#database-layout)
  - [Starter text](#starter-text)
- [Deployment](#deployment)
  - [Netlify (recommended)](#netlify-recommended)
  - [Vercel](#vercel)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

All personal content (bio, experience, skills, projects and so on) is stored in a **Firebase Realtime Database** and edited in the site's own admin portal. Pages are static and refresh from the database every 5 minutes, so changing content needs no code change and no new deployment.

| Route | What it shows |
|---|---|
| `/` | Home page: hero with a small terminal, impact counters, experience, projects, skills, offers, education and awards, contact |
| `/projects` | Every project, with its full tech stack |
| `/projects/<name>` | Case study of a project, for those that have one. The address follows the project's title |
| `/dev` | Full-screen terminal |
| `/admin` | Admin portal, for the owner only |

---

## Features

| Feature | Details |
|---|---|
| **Interactive terminal** | In the hero and full screen on `/dev`. Type `help` for the commands; `match` compares a pasted job post with the listed skills, `bench` draws before and after bars, `log` shows the career as a git log. Tab completes, the arrow keys recall, and typos get a suggestion |
| **Plain-language experience** | Each job tells what changed and by how much. A switch adds the engineering detail |
| **Project demos and case studies** | The first project answers sample questions on the home page; a case study walks through how the project works |
| **Skills explorer** | Select a skill to see which job or project used it |
| **Command palette** | `⌘K` / `Ctrl+K` jumps to any section, link or action |
| **Guided tour** | A short walk through the highlights of the page |
| **Light and dark themes** | The default comes from the database; a visitor's choice is remembered in `localStorage` |
| **Link preview image** | `/opengraph-image` is drawn from the current name, tagline and first before/after comparison |
| **Contact form** | `/api/contact` sends the message by email through **Resend** |
| **Admin portal** | Edits the content, order and visibility of every section. Edits are shown for review before they are saved |
| **Accessible motion** | Animations stay off for visitors who ask their system for reduced motion |

---

## Tech Stack

**Runtime & Framework**

- [Next.js 15](https://nextjs.org/) (App Router, Server Components, ISR)
- [React 18](https://react.dev/)
- [TypeScript 5](https://www.typescriptlang.org/)

**Styling**

- [Tailwind CSS 3](https://tailwindcss.com/) — utility-first CSS with class-based dark mode
- Component styles and motion in plain CSS (`app/site.css`), including scroll-driven animations
- [Archivo](https://fonts.google.com/specimen/Archivo) through `next/font`; the terminal uses the system's monospace font

**UI Components & Libraries**

- [Lucide React](https://lucide.dev/) — icon set
- [Zustand](https://zustand.docs.pmnd.rs/) — small shared stores (active section, tour, admin session)
- [React Hook Form](https://react-hook-form.com/) with [Zod](https://zod.dev/), [dnd kit](https://dndkit.com/) and [Framer Motion](https://www.framer.com/motion/) — admin portal only

**Backend / API**

- [Resend](https://resend.com/) — transactional email for the contact form
- [Firebase Realtime Database](https://firebase.google.com/docs/database) — content, read over its REST API
- [Firebase Authentication](https://firebase.google.com/docs/auth) — sign-in for the admin portal

**Deployment**

- [Netlify](https://netlify.com/) with `@netlify/plugin-nextjs`

---

## Project Structure

```
nextjs-portfolio/
├── app/
│   ├── layout.tsx              # Fonts, metadata, theme and data providers
│   ├── site.css                # Design tokens, components and motion of the public pages
│   ├── globals.css             # Tailwind and the admin portal's base styles
│   ├── opengraph-image.tsx     # Link preview image
│   ├── not-found.tsx
│   ├── (home)/                 # Home page and its loading skeleton
│   ├── projects/               # All projects, and [slug]/ for case studies
│   ├── dev/                    # Full-screen terminal
│   ├── admin/                  # Admin portal, one folder per section
│   └── api/
│       ├── contact/            # Sends the contact form through Resend
│       └── import-logo/        # Fetches a company logo for the admin portal
├── components/
│   ├── sections/               # Home page sections
│   ├── terminal/               # commands.ts (list), output.tsx (what each prints), CommandLine.tsx
│   ├── admin/                  # Form controls and layout of the admin portal
│   └── …                       # Navbar, CommandPalette, Tour, ProjectDemo, CaseStudySteps, …
├── contexts/                   # Theme, portfolio data, admin layout
├── hooks/                      # Public hooks, and admin/ for loading and saving each section
├── store/                      # Zustand stores
├── types/                      # Shape of the stored content
├── lib/
│   ├── getPortfolioData.ts     # Reads the database, refreshed every 5 minutes
│   ├── normalizePortfolioData.ts  # Fills gaps, drops drafts and sorts, so components can trust the data
│   ├── data.ts                 # Section keys, order and names
│   ├── starterContent.ts       # Wording used until a field is saved
│   ├── siteMotion.ts           # Pointer and background effects
│   └── admin/                  # Firebase access, form validation, change review
└── public/images/              # Coding profile and company logos
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x (or `pnpm` / `yarn`)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/souptik4572/nextjs-portfolio.git
cd nextjs-portfolio

# 2. Install dependencies
npm install
```

### Environment Variables

Create a `.env.local` file in the project root. Both variables are optional but required for their respective features:

```env
# Resend API key — required for the contact form to send emails
RESEND_API_KEY=re_xxxxxxxx

# Firebase Realtime Database REST endpoint — enables live content updates via ISR
# If omitted, the app uses the static lib/portfolioData.json fallback
FIREBASE_DATABASE_URL=https://<your-project-id>-default-rtdb.firebaseio.com
```

> **Tip:** The application is fully functional without either variable — the contact form will fail gracefully and content will load from the static JSON.

### Running Locally

```bash
# Development server with hot-reload
npm run dev

# Production build
npm run build

# Serve the production build locally
npm start

# Lint
npm run lint
```

Open [http://localhost:3000](http://localhost:3000) in your browser.  
The interactive terminal is available at [http://localhost:3000/dev](http://localhost:3000/dev).

---

## Content

### Admin portal

Sign in at `/admin/login` with the account whose user ID is allowed. Each section has its own page:

| Page | What it edits |
|---|---|
| Intro | Name, roles, tagline, availability, bio, terminal facts, contact text and links, coding profiles |
| Impact | Counters under the hero |
| Experience | Jobs: highlights, and the home page story with its before/after bars and outcomes |
| Projects | Projects and their order, home page card, demo questions, case study |
| Skills, Achievements, Education, Notable Offers | The matching sections |
| Layout | Which sections are visible, and in what order |
| Meta & SEO | Page titles and descriptions, terminal texts, default theme |

A saved change appears on the site within about 5 minutes.

### Database layout

| Key | Description |
|---|---|
| `layout.section_order` | `{ enabled, order }` for each section |
| `theme.defaultMode` | Theme for first-time visitors (`"light"` or `"dark"`) |
| `meta` | `title`, `description`, `keywords` and Open Graph fields |
| `terminal` | Prompt, window title and welcome text of the terminal |
| `personal` | Name, roles, bio, links, tagline, availability, coding profiles |
| `impact` | Counters: value, suffix, label |
| `skills` | Skill groups and their items |
| `experience` | Jobs. `story` holds the plain-language version |
| `projects` | Projects. `showcase` holds the home page card, the demo and the case study |
| `achievements` | Awards, hackathons and other recognition |
| `notable_offers` | Offers received; `visible` hides one |
| `education` | Degrees |

### Starter text

Some fields came with the redesign, such as the tagline, job stories and case studies. Until one of them is saved in the admin portal, the site shows the wording from `lib/starterContent.ts`. The admin forms start from the same wording, and whatever is saved there wins, including a field that was cleared.

---

## Deployment

### Netlify (recommended)

The repository ships with a pre-configured [`netlify.toml`](netlify.toml):

```toml
[build]
  command = "next build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"
```

1. Push the repository to GitHub.
2. Connect it to a new Netlify site.
3. Add `RESEND_API_KEY` and (optionally) `FIREBASE_DATABASE_URL` as **Environment Variables** in the Netlify dashboard.
4. Deploy — Netlify handles the rest automatically.

### Vercel

```bash
npx vercel
```

Add the same environment variables in the Vercel project settings.

---

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository.
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feat/your-feature`
5. Open a pull request.

---

## License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.
