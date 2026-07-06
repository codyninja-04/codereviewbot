# CodeReviewBot

An instant, senior level code review from Claude. Paste code in the browser or connect a GitHub repo, and every review comes back with a score out of ten, a plain English summary, and each issue ranked from critical down to a nice to know, with a before and after fix. It is the reviewer a lot of junior developers do not have sitting next to them.

## How it works

- **Web review** — paste code into the in-browser Monaco editor, pick a language, optionally add a line of context and a few focus areas, and hit review. Claude returns a structured review that the app renders as a score card and a sorted list of issue cards.
- **Pull request bot** — install the GitHub App on a repo and every new or updated PR gets reviewed automatically. The review lands as a PR comment: a clean PR gets a plain comment, a weak one requests changes.

## Tech stack

- Next.js 14 (App Router) and TypeScript in strict mode
- Supabase for auth (GitHub OAuth) and Postgres with row level security
- Claude (`claude-sonnet-5`) as the review engine
- GitHub Apps API for the PR bot, via `@octokit/app`
- Monaco (`@monaco-editor/react`) for code input
- Upstash Redis for per user monthly rate limiting
- Stripe for the Pro subscription
- Tailwind CSS, deployed on Vercel

## Getting started

```bash
npm install
cp .env.local.example .env.local   # then fill in the values
npm run dev
```

Run the migration in `supabase/migrations/001_initial_schema.sql` against your Supabase project. It creates the tables, the row level security policies, a trigger that gives every new user a profile, and the `increment_review_count` function the app calls after each review.

The only keys you strictly need to try the web review flow are the Supabase pair and `ANTHROPIC_API_KEY`. The GitHub App, Stripe and Upstash keys light up the PR bot, billing and rate limiting respectively. Leave the Upstash keys blank in local dev and the limiter falls open so you are never blocked.

## Project layout

```
app/
  (public)/        landing page and the no-signup demo
  (auth)/          GitHub sign in
  (app)/           the signed in tool: review, history, github, settings, billing
  api/             review, github (webhook/repos/install), billing, usage
components/
  review/          the editor, issue cards, diffs, score card, workbench
  history/ github/ layout/ settings/ billing/
lib/
  claude/          the code and PR review engines
  github/          the App client, diff fetch, comment poster
  supabase/        server and browser clients
  rate-limit/      the Upstash limiter
supabase/migrations/
```

## Plans

- **Free** — 10 manual reviews a month, 5 automatic PR reviews, 30 days of history.
- **Pro ($12/mo)** — unlimited manual and PR reviews, history forever, refactored code on every review, per-repo rules.
