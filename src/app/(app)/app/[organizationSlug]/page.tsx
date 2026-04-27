import { notFound } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock3, FileText, Images, PenLine, Users } from "lucide-react";

import { getMembership, getOrganizationBySlug } from "@/lib/auth/organization";
import { createClient } from "@/lib/supabase/server";

const fallbackStories = [
  { title: "County budget vote moves to final hearing", status: "in_review", channel: "newspaper", due_at: "Today 4:00 PM" },
  { title: "Spring home guide profiles local renovators", status: "draft", channel: "lifestyle", due_at: "Tomorrow" },
  { title: "Phonebook business updates awaiting proof", status: "copy_edit", channel: "directory", due_at: "Friday" },
];

export default async function OrganizationDashboardPage({
  params,
}: {
  params: Promise<{ organizationSlug: string }>;
}) {
  const { organizationSlug } = await params;
  const organization = await getOrganizationBySlug(organizationSlug);

  if (!organization) {
    notFound();
  }

  const membership = await getMembership(organization.id);
  if (!membership) {
    notFound();
  }

  const supabase = await createClient();
  const { data: stories } = await supabase
    .from("stories")
    .select("id, title, status, channel, due_at, updated_at")
    .eq("organization_id", organization.id)
    .order("updated_at", { ascending: false })
    .limit(8);

  const storyRows = stories?.length ? stories : fallbackStories;

  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <section className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="border border-[#d7d0c3] bg-white p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Daily flow</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#132238]">Story desk</h2>
            </div>
            <span className="border border-[#d7d0c3] px-3 py-1 text-sm text-[#52616b]">Role: {membership.role}</span>
          </div>
          <div className="mt-5 grid gap-3">
            {storyRows.map((story) => (
              <article key={story.title} className="grid gap-3 border border-[#e1dbd0] bg-[#fbfaf6] p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                <div>
                  <h3 className="font-semibold text-[#132238]">{story.title}</h3>
                  <p className="mt-1 text-sm capitalize text-[#52616b]">{story.channel} / {story.status.replace("_", " ")}</p>
                </div>
                <div className="inline-flex items-center gap-2 text-sm text-[#9b4d2e]">
                  <Clock3 aria-hidden className="h-4 w-4" />
                  {story.due_at ?? "No deadline"}
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          {[
            { label: "Drafts in motion", value: storyRows.length, icon: FileText },
            { label: "Assets awaiting pairing", value: 6, icon: Images },
            { label: "Freelancer deadlines", value: 4, icon: Users },
            { label: "Style issues this week", value: 12, icon: PenLine },
          ].map((metric) => {
            const Icon = metric.icon;
            return (
              <div key={metric.label} className="flex items-center justify-between border border-[#d7d0c3] bg-white p-4">
                <div>
                  <p className="text-sm text-[#52616b]">{metric.label}</p>
                  <p className="mt-1 text-2xl font-semibold text-[#132238]">{metric.value}</p>
                </div>
                <Icon aria-hidden className="h-6 w-6 text-[#476a6f]" />
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="border border-[#d7d0c3] bg-white p-5">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#476a6f]"><CheckCircle2 className="h-4 w-4" /> Ready for proof</div>
          <p className="mt-3 text-3xl font-semibold text-[#132238]">3 pages</p>
          <p className="mt-2 text-sm leading-6 text-[#52616b]">Lifestyle section has approved copy and paired images.</p>
        </div>
        <div className="border border-[#d7d0c3] bg-white p-5">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#9b4d2e]"><AlertTriangle className="h-4 w-4" /> Blocking print</div>
          <p className="mt-3 text-3xl font-semibold text-[#132238]">5 items</p>
          <p className="mt-2 text-sm leading-6 text-[#52616b]">Missing captions, advertiser approvals, or proof uploads.</p>
        </div>
        <div className="border border-[#d7d0c3] bg-white p-5">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#476a6f]"><Clock3 className="h-4 w-4" /> Next press deadline</div>
          <p className="mt-3 text-3xl font-semibold text-[#132238]">Thu 6 PM</p>
          <p className="mt-2 text-sm leading-6 text-[#52616b]">Final ads and obituaries lock before export.</p>
        </div>
      </section>
    </main>
  );
}