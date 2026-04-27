import { notFound } from "next/navigation";

import { createStyleGuideRule } from "@/app/(app)/app/[organizationSlug]/style-guide/actions";
import { getMembership, getOrganizationBySlug } from "@/lib/auth/organization";
import { createClient } from "@/lib/supabase/server";

export default async function StyleGuidePage({
  params,
  searchParams,
}: {
  params: Promise<{ organizationSlug: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ organizationSlug }, query] = await Promise.all([params, searchParams]);
  const organization = await getOrganizationBySlug(organizationSlug);

  if (!organization) {
    notFound();
  }

  const membership = await getMembership(organization.id);
  if (!membership) {
    notFound();
  }

  const supabase = await createClient();
  const { data: rules } = await supabase
    .from("style_guide_rules")
    .select("id, name, category, severity, guidance, pattern, replacement, enabled")
    .eq("organization_id", organization.id)
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto grid max-w-7xl gap-4 px-5 py-6 lg:grid-cols-[420px_1fr]">
      <section className="border border-[#d7d0c3] bg-white p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">House style</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#132238]">Add rule</h2>
        {query.error ? <p className="mt-4 border border-[#e89a9a] bg-[#fff1f1] px-3 py-2 text-sm text-[#8a1f1f]">{decodeURIComponent(query.error)}</p> : null}
        <form action={createStyleGuideRule} className="mt-5 space-y-4">
          <input name="organizationSlug" type="hidden" value={organization.slug} />
          <label className="block text-sm font-medium text-[#263642]">
            Rule name
            <input className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="name" placeholder="Use adviser, not advisor" required />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium text-[#263642]">
              Category
              <input className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="category" placeholder="Terminology" required />
            </label>
            <label className="block text-sm font-medium text-[#263642]">
              Severity
              <select className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="severity" defaultValue="warning">
                <option value="critical">Critical</option>
                <option value="warning">Warning</option>
                <option value="suggestion">Suggestion</option>
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium text-[#263642]">
            Pattern
            <input className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="pattern" placeholder="advisor" />
          </label>
          <label className="block text-sm font-medium text-[#263642]">
            Replacement
            <input className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="replacement" placeholder="adviser" />
          </label>
          <label className="block text-sm font-medium text-[#263642]">
            Guidance
            <textarea className="mt-1 min-h-28 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="guidance" placeholder="Explain when this applies and any exceptions." required />
          </label>
          <button className="bg-[#132238] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#243b53]" type="submit">
            Save rule
          </button>
        </form>
      </section>

      <section className="border border-[#d7d0c3] bg-white p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Rules</p>
            <h2 className="mt-2 text-2xl font-semibold text-[#132238]">Active guide</h2>
          </div>
          <span className="border border-[#d7d0c3] px-3 py-1 text-sm text-[#52616b]">{rules?.length ?? 0} rules</span>
        </div>
        <div className="mt-5 grid gap-3">
          {(rules ?? []).map((rule) => (
            <article key={rule.id} className="border border-[#e1dbd0] bg-[#fbfaf6] p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-semibold text-[#132238]">{rule.name}</h3>
                  <p className="mt-1 text-sm text-[#52616b]">{rule.category} / {rule.severity}</p>
                </div>
                <span className="border border-[#d7d0c3] px-2 py-1 text-xs font-medium text-[#476a6f]">{rule.enabled ? "Enabled" : "Paused"}</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#263642]">{rule.guidance}</p>
              {rule.replacement ? <p className="mt-2 text-sm text-[#9b4d2e]">Preferred: {rule.replacement}</p> : null}
            </article>
          ))}
          {!rules?.length ? (
            <div className="border border-dashed border-[#d7d0c3] p-6 text-sm leading-6 text-[#52616b]">
              No style guide rules yet.
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}