# The Technologian Platform (`ttsp-newsroom`)

An internal editorial, content scheduling, and publication management platform built for **The Technologian**, the official student media organization of **Cebu Institute of Technology – University (CIT-U)**.

> **Collaboration Repository:** `jairuscolindres/ttsp-newsroom` *(private organization repository — 26 commits authored by `@Demyiien` across 4 feature branches)*

---

## My Contributions (`@Demyiien`)

### 1. Interactive Editorial Calendar & Scheduled Post Publishing
*Branches: `feat/josh/calendar-grid-view`, `feat/josh/add-calendar-publishing`, `feat/josh/calendar-post-schedule-integration`*

- Replaced the static vertical event card list with a **responsive 7-column calendar grid** supporting **Month** and **Week** views.
- Built semantic event chips, integrated **Add Event** and **Event Details** modals, and extended the `calendar_events` schema with a `location` field.
- Integrated **scheduled post publishing** directly into the calendar workflow so editorial teams can track upcoming releases alongside newsroom events.
- Hardened calendar data fetching: typed insert payloads, deduplicated TypeScript types, optimized weekly queries, removed hardcoded account IDs to prevent foreign-key constraint errors, and added refetch error handling.

### 2. Live Newsroom Dashboard Metrics, Action Queue & Deadlines
*Branch: `feat/josh/live-dashboard-metrics`*

- Wired the newsroom dashboard to live **Supabase** data for real-time publication metrics, editorial action queues, and upcoming deadlines.
- Tuned Supabase server fetch timeouts to prevent false aborts on slower networks and verified profile persistence before displaying success states.

### 3. Admin Staff Directory, Role Management & Account Drawer
*Branches: `feat/josh/admin-role-management`, `feat/josh/manage-admin-accounts`*

- Built the **Admin Staff Directory** and account management workflow allowing administrators to manage user roles (`ADMIN` vs `USER`) and toggle account activation status.
- Wired the per-account **Manage** action into a clean **slide-over account drawer** and resolved layout double-scrollbar issues.
- Hardened auth and admin session flows to **prevent administrator self-lockout** and preserve surfaceable authentication error messages.

### 4. Frontend & Platform Polish
- Centered and refined the sign-in screen UI, suppressed browser-extension hydration warnings in the Next.js root layout, and resolved rebase/build regressions across `dev`.

---

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org) (App Router, Turbopack)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI & Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & Radix UI / shadcn/ui components
- **Database & Auth**: [Supabase](https://supabase.com/) (PostgreSQL, Supabase Auth, Row Level Security)
- **Package Manager**: [pnpm](https://pnpm.io/)

---

## Architecture Overview

- **App Router + Server Actions**: Modular Next.js App Router pages for dashboards, editorial calendar, post workflows, user profiles, and admin tools.
- **Supabase PostgreSQL + RLS**: Relational schema with Row Level Security policies, Supabase CLI migrations, and seed scripts for role-based newsroom access.
- **Team Workflow**: Ticket-driven sprint collaboration (`tickets/`, `ticketsguideline.md`), PR code reviews, and branch rebasing against `dev`.
