# Newsroom OS

A Next.js App Router + Supabase publishing operations platform for small and mid-sized newspaper and publication companies.

## Stack

- Next.js 16 App Router with TypeScript
- Tailwind CSS 4
- Supabase Auth, Postgres, RLS, and Storage
- Vercel AI SDK with OpenAI
- Zod validation

## Local Setup

1. Install dependencies.

```bash
npm install
```

2. Create `.env.local` from `.env.example`.

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
OPENAI_API_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3003
NEXT_PUBLIC_DEV_HOSTNAME=cory-pc
```

3. Run the Supabase migration in `supabase/migrations/202604260001_initial_schema.sql` against your local or hosted Supabase project.

4. Start the app.

```bash
npm run dev
```

5. Sign up, create an organization, then open `/app/[organizationSlug]`.

## Scripts

```bash
npm run dev
npm run dev:localhost
npm run lint
npm run typecheck
npm run build
```

## Local Hostnames

`npm run dev` binds Next.js to `0.0.0.0` on port 3003, so the same dev server can be reached through both localhost and this PC name:

```bash
http://localhost:3003
http://cory-pc:3003
```

This repo defaults to port 3003 because ports 3000-3002 are already in use on this machine. If port 3003 is already in use later, Next.js will print the actual port. Use that same port with both hosts.

For Supabase Auth magic links, add both host variants to your Supabase project's allowed redirect URLs for the ports you use locally, such as:

```text
http://localhost:3000/auth/callback
http://cory-pc:3000/auth/callback
http://localhost:3003/auth/callback
http://cory-pc:3003/auth/callback
```

Magic-link redirects use the request origin, so signing in from `cory-pc` returns to `cory-pc`, and signing in from `localhost` returns to `localhost`.

## Implemented Foundation

- Auth pages for email/password and magic link entry.
- Next 16 `src/proxy.ts` route protection for `/app` routes.
- Supabase clients for browser, server, secret-key, and proxy contexts.
- Multi-tenant organization onboarding.
- Organization-scoped newsroom shell and dashboard.
- Placeholder modules for stories, assets, freelancers, print, and business operations.
- Style guide rule management UI.
- `POST /api/ai/proofread` with session checks, organization membership, role checks, rate limiting, Vercel AI SDK structured output, and audit writes.
- Initial Supabase schema, RLS policies, and private Storage bucket policies.

## Notes

Next.js 16 renamed Middleware to Proxy. This project uses `src/proxy.ts` for the route-protection behavior that older Next.js apps would typically put in `middleware.ts`.
