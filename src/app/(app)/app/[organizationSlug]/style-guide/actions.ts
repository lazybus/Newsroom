"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getCurrentUser, getMembership, getOrganizationBySlug } from "@/lib/auth/organization";
import { createClient } from "@/lib/supabase/server";

const ruleSchema = z.object({
  organizationSlug: z.string().min(1),
  name: z.string().min(2).max(120),
  category: z.string().min(2).max(60),
  severity: z.enum(["critical", "warning", "suggestion"]),
  pattern: z.string().max(500).optional(),
  replacement: z.string().max(500).optional(),
  guidance: z.string().min(5).max(2000),
});

export async function createStyleGuideRule(formData: FormData) {
  const parsed = ruleSchema.safeParse({
    organizationSlug: formData.get("organizationSlug"),
    name: formData.get("name"),
    category: formData.get("category"),
    severity: formData.get("severity"),
    pattern: formData.get("pattern") || undefined,
    replacement: formData.get("replacement") || undefined,
    guidance: formData.get("guidance"),
  });

  if (!parsed.success) {
    redirect("?error=invalid_rule");
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const organization = await getOrganizationBySlug(parsed.data.organizationSlug);
  if (!organization) {
    redirect("/app");
  }

  const membership = await getMembership(organization.id);
  if (!membership || !["owner", "admin", "editor"].includes(membership.role)) {
    redirect(`/app/${organization.slug}/style-guide?error=forbidden`);
  }

  const supabase = await createClient();
  const { error } = await supabase.from("style_guide_rules").insert({
    organization_id: organization.id,
    name: parsed.data.name,
    category: parsed.data.category,
    severity: parsed.data.severity,
    pattern: parsed.data.pattern ?? null,
    replacement: parsed.data.replacement ?? null,
    guidance: parsed.data.guidance,
    created_by: user.id,
  });

  if (error) {
    redirect(`/app/${organization.slug}/style-guide?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(`/app/${organization.slug}/style-guide`);
}