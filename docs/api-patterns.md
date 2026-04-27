# API Patterns

This project uses two API patterns because Supabase RLS and external services need different handling.

## RLS Pass-Through Handlers

Use this pattern for normal Supabase CRUD. Create the server Supabase client from request cookies and let RLS enforce access.

```ts
const supabase = await createClient();
const { data, error } = await supabase
  .from("stories")
  .select("*")
  .eq("organization_id", organizationId);
```

The important rule: do not use the Supabase secret key for ordinary user operations. Browser, server component, and RLS pass-through route handlers should use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

## External-Service Handlers

Use `requireUser` before calling OpenAI, payment processors, email providers, or other external services. `requireUser` validates the session, checks organization membership, optionally checks roles, and returns user/org context.

```ts
const { response, context } = await requireUser(request, {
  organizationId,
  allowedRoles: editorialRoles,
});

if (response || !context) {
  return response;
}
```

After that, the handler may call the external service and write audit records with the authenticated Supabase client.

## Current External Route

`POST /api/ai/proofread` validates input with Zod, requires an editorial role, rate limits by organization/user, fetches active style guide rules, calls OpenAI through the Vercel AI SDK, writes a proofreading run, writes issue rows, records token usage, and returns structured issues.

## Next API Work

- Story CRUD and version snapshot routes.
- Asset upload signing and metadata routes.
- Freelancer assignment routes with restricted role behavior.
- Print edition and page placement routes.
- Audit event helper shared by sensitive mutations.