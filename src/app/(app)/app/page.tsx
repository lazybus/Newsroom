import Link from "next/link";

import { getOrganizationsForCurrentUser } from "@/lib/auth/organization";
import { hasSupabaseEnv } from "@/lib/env";

export default async function AppIndexPage() {
  if (!hasSupabaseEnv()) {
    return (
      <main className="min-h-screen bg-[#f4f1e8] px-6 py-10 text-[#1f2933]">
        <section className="mx-auto max-w-4xl border border-[#d7d0c3] bg-white p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Setup needed</p>
          <h1 className="mt-4 text-3xl font-semibold text-[#132238]">Connect Supabase to continue.</h1>
          <p className="mt-3 max-w-2xl leading-7 text-[#52616b]">
            Add the values from `.env.example` to `.env.local`, run the migrations, and restart the dev server.
          </p>
        </section>
      </main>
    );
  }

  const memberships = await getOrganizationsForCurrentUser();
  const firstOrganization = memberships.at(0)?.organizations;

  if (firstOrganization && !Array.isArray(firstOrganization)) {
    return (
      <main className="min-h-screen bg-[#f4f1e8] px-6 py-10 text-[#1f2933]">
        <section className="mx-auto max-w-4xl border border-[#d7d0c3] bg-white p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Workspace</p>
          <h1 className="mt-4 text-3xl font-semibold text-[#132238]">{firstOrganization.name}</h1>
          <Link className="mt-6 inline-flex bg-[#132238] px-4 py-2.5 text-sm font-semibold text-white" href={`/app/${firstOrganization.slug}`}>
            Open newsroom
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f1e8] px-6 py-10 text-[#1f2933]">
      <section className="mx-auto max-w-4xl border border-[#d7d0c3] bg-white p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Onboarding</p>
        <h1 className="mt-4 text-3xl font-semibold text-[#132238]">Create or join a publication.</h1>
        <Link className="mt-6 inline-flex bg-[#132238] px-4 py-2.5 text-sm font-semibold text-white" href="/app/onboarding">
          Start setup
        </Link>
      </section>
    </main>
  );
}