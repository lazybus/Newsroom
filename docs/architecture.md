# Architecture

Newsroom OS is organized around a tenant-secured publication workspace. Every operational record belongs to an organization, and most user flows resolve the active organization from `/app/[organizationSlug]` before reading or writing data.

## Application Layers

- `src/app/(auth)` contains public auth screens and server actions.
- `src/app/(app)/app` contains protected application routes.
- `src/app/api` contains route handlers.
- `src/lib/supabase` contains Supabase clients for browser, server, secret-key, and proxy contexts.
- `src/lib/auth` contains user and organization membership helpers.
- `src/lib/permissions` contains shared role checks.
- `src/lib/proofreading` contains AI proofreading prompt and schema code.
- `supabase/migrations` contains the source of truth for schema, RLS, and Storage policy setup.

## Tenant Model

The tenant root is `organizations`. Users gain access through `organization_members`, which stores one role per organization. The initial roles are owner, admin, editor, reporter, designer, freelancer, advertiser, and subscriber.

All tenant-owned tables include `organization_id`. RLS policies never trust `organization_id` from a request by itself; they check whether `auth.uid()` is a member of the requested organization.

## Product Modules

- Editorial: stories, story versions, assignments, sections, and publications.
- Assets: assets and content pairings.
- Freelancers: freelancer profiles and freelancer assignments.
- Print: print editions and pages.
- Business: advertisers, classifieds, and phonebook entries.
- AI: style guide rules, proofreading runs, proofreading issues, and AI usage events.
- Audit: append-only audit events for sensitive operational activity.

## First Vertical Slice

The current implementation ships a secure spine and the first usable surfaces: auth, organization onboarding, dashboard, style guide rules, and a proofreading API. The next practical step is to replace placeholder module pages with CRUD workflows for stories and assets, because those unlock asset pairing, print placement, and proofreading tied to real story versions.