# RLS And Storage Policy Notes

## Principles

- RLS is enabled on every tenant-scoped table.
- Tenant access is derived from `auth.uid()` and `organization_members`.
- Client and server CRUD should use the authenticated Supabase client, not the secret-key client.
- Supabase secret-key usage should be reserved for maintenance, migrations, trusted admin jobs, or webhooks that cannot run as an end user.
- Storage object names must start with the organization UUID: `{organization_id}/{asset_id}/filename.ext`.

## Helper Functions

The migration creates these helpers:

- `public.is_org_member(organization_id)` checks membership for the current authenticated user.
- `public.has_org_role(organization_id, roles)` checks role-based permissions.
- `public.storage_organization_id(path)` safely extracts the organization UUID from a Storage object path.

The membership helpers are `security definer` functions so policies can check membership without recursive RLS problems on `organization_members`.

## Storage Buckets

The migration creates two private buckets:

- `publication-assets`
- `print-proofs`

Policies allow members to read and upload objects in their organization prefix. Owners, admins, editors, and designers can update. Only owners and admins can delete.

## Manual Isolation Checklist

1. Create two organizations with different users.
2. Add stories, assets, style rules, and print editions under both organizations.
3. Confirm each user only sees rows from their organization.
4. Upload files under `{organization_id}/...` and confirm cross-organization reads fail.
5. Try writing a row with another organization's `organization_id` and confirm RLS rejects it.
6. Try calling `POST /api/ai/proofread` with another organization's ID and confirm it returns 403.