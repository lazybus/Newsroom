import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/organization";
import { hasSupabaseEnv } from "@/lib/env";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!hasSupabaseEnv()) {
    return children;
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return children;
}