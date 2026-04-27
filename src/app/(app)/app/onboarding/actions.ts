"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth/organization";
import { createClient } from "@/lib/supabase/server";

const organizationSchema = z.object({
  name: z.string().min(2).max(120).trim(),
  slug: z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .trim(),
});

export async function createOrganization(formData: FormData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const parsed = organizationSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
  });

  if (!parsed.success) {
    redirect("/app/onboarding?error=invalid_organization");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("organizations").insert({
    name: parsed.data.name,
    slug: parsed.data.slug,
    owner_id: user.id,
  });

  if (error) {
    redirect(`/app/onboarding?error=${encodeURIComponent(error.message)}`);
  }

  redirect(`/app/${parsed.data.slug}`);
}