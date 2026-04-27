import type { OrganizationRole } from "@/lib/auth/organization";

export const editorialRoles: OrganizationRole[] = [
  "owner",
  "admin",
  "editor",
  "reporter",
  "designer",
];

export const adminRoles: OrganizationRole[] = ["owner", "admin"];

export function hasRole(role: OrganizationRole | null | undefined, allowed: OrganizationRole[]) {
  return Boolean(role && allowed.includes(role));
}