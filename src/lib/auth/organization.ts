import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

export type OrganizationRole =
  | "owner"
  | "admin"
  | "editor"
  | "reporter"
  | "designer"
  | "freelancer"
  | "advertiser"
  | "subscriber";

type OrganizationSummary = {
  id: string;
  name: string;
  slug: string;
};

type MembershipWithOrganization = {
  role: OrganizationRole;
  organizations: OrganizationSummary | OrganizationSummary[] | null;
};

export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
});

export const getOrganizationsForCurrentUser = cache(async () => {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("organization_members")
    .select("role, organizations(id, name, slug)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as unknown as MembershipWithOrganization[];
});

export async function getOrganizationBySlug(slug: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("organizations")
    .select("id, name, slug")
    .eq("slug", slug)
    .single();

  if (error) {
    return null;
  }

  return data;
}

export async function getMembership(organizationId: string) {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from("organization_members")
    .select("id, role, display_name")
    .eq("organization_id", organizationId)
    .eq("user_id", user.id)
    .single();

  if (error) {
    return null;
  }

  return data;
}