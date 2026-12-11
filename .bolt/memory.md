# Project memory

## Product intent & audience

- Real product is **"My AI Career Assistant"** (originally on lovable.dev); this Bolt workspace hosts a working rebuild. Target user: job seekers seeking a full personal job-search platform.
- The user has a large staged module plan (job matching, dashboard, job cards, application tracker, Gmail OAuth, daily scheduled search, job safety checker, AI career assistant, interview tracker, notifications, DB/security, free-plan rules, final testing/integration-status page). Treat it as the roadmap; implement in logical stages, prioritizing a reliable working system. Do not label unfinished/demo features as completed.
- First increment shipped earlier: Dashboard with counts, editable My Profile, Find Jobs (8 sample jobs, Save/Apply), Saved Jobs, Applied Jobs with status workflow, Settings. "Matching" = profile skills vs. required skills with green badge.
- Later stage added: secure account-based profile DB structure, private resume storage (PDF/DOCX), resume versions, expanded job detail/matching fields, job-source status records, sign-in/sign-up, Resume Manager, transparent rule-based matching page, Job Sources page.
- Explicitly deferred historically: Gmail integration, AI APIs, live scraping, all-at-once builds. Free-tier only.

## Brand personality & voice

- Professional, production-quality, honest about feature status; blue-and-white theme per user.

## Visual design & UX direction

- Left sidebar nav (target full list: Dashboard, My Profile, Resume Manager, Find Jobs, AI Job Matches, Job Sources, Saved Jobs, Applied Jobs, Interview Tracker, AI Career Assistant, Email Alerts, Notifications, Settings).
- Blue-and-white palette; green "Skill match" badges; search/filter bars on listings; mobile responsive required.
- Stack: Vite + React, Tailwind, lucide-react icons, `@/` alias (global rules in `.bolt/prompt`); no extra UI/icon packages.

## Decisions, constraints & rationale

- Zero budget; no paid APIs or payment cards. Any integration needing credentials requires explanation, free-tier check, source, and explicit user authorization first.
- Supabase is the sole database — **never localStorage as primary store**. Auth is now real (sign-in/sign-up); use user-level authorization/RLS; credentials only in env vars/secret storage; never expose API keys. Private resume storage bucket.
- Do not delete existing DB records; inspect existing schema before changes; prevent duplicates (saved jobs, emails, vacancies).
- Resume upload, replacement, and retrieval supported; AI features must not be fabricated — fall back to clearly-labelled transparent rule-based matching when no AI API is connected.
- Sample jobs remain pending real job sources; labelled "Sample job".
- Preserve all working features; don't remove/redesign without asking.
- Build status: last diagnostic reported unresolved `useAuth` import (file reportedly now exists) — next session must verify/fix frontend wiring and run a fresh build check before adding features.
- Final delivery must include an integration status page (Working / Not connected / Requires API credentials / Needs user authorization / Demo only).

## Open questions & assumptions

- Original lovable.dev app used local storage — migration of old user data unresolved.
- Gmail OAuth (connect/disconnect, daily "Your Daily AI Job Matches" email, test email, duplicate prevention) still unplanned/unbuilt; requires user authorization for OAuth setup.
- Scheduling for daily job search: free-tier-compatible option not yet chosen; must not claim scheduled execution until configured.
- AI provider choice for future AI features undecided; must be free/optional.
- Next-step candidates awaiting user choice: fix build first, then proceed through remaining modules in staged order.