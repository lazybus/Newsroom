import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";
import type { OrganizationRole } from "@/lib/auth/organization";

export type ApiContext = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  user: NonNullable<Awaited<ReturnType<Awaited<ReturnType<typeof createClient>>["auth"]["getUser"]>>["data"]["user"]>;
  organizationId: string;
  role: OrganizationRole;
};

type GuardOptions = {
  allowedRoles?: OrganizationRole[];
  organizationId?: string | null;
};

export async function requireUser(request: NextRequest, options: GuardOptions = {}) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      context: null,
    };
  }

  const organizationId =
    options.organizationId ?? request.nextUrl.searchParams.get("organizationId");

  if (!organizationId) {
    return {
      response: NextResponse.json({ error: "Missing organization context" }, { status: 400 }),
      context: null,
    };
  }

  const { data: membership, error: membershipError } = await supabase
    .from("organization_members")
    .select("role")
    .eq("organization_id", organizationId)
    .eq("user_id", user.id)
    .single();

  if (membershipError || !membership) {
    return {
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
      context: null,
    };
  }

  if (options.allowedRoles && !options.allowedRoles.includes(membership.role)) {
    return {
      response: NextResponse.json({ error: "Insufficient permissions" }, { status: 403 }),
      context: null,
    };
  }

  return {
    response: null,
    context: {
      supabase,
      user,
      organizationId,
      role: membership.role,
    } satisfies ApiContext,
  };
}