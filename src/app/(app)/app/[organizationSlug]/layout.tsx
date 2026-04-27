import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, Bot, BriefcaseBusiness, CalendarDays, Image, Newspaper, Users } from "lucide-react";

import { signOut } from "@/app/(auth)/actions";
import { getMembership, getOrganizationBySlug } from "@/lib/auth/organization";

const navItems = [
  { href: "", label: "Dashboard", icon: Newspaper },
  { href: "/stories", label: "Stories", icon: Archive },
  { href: "/assets", label: "Assets", icon: Image },
  { href: "/freelancers", label: "Freelancers", icon: Users },
  { href: "/print", label: "Print", icon: CalendarDays },
  { href: "/business", label: "Business", icon: BriefcaseBusiness },
  { href: "/style-guide", label: "Style guide", icon: Bot },
];

export default async function OrganizationLayout({
  children,
  params,
}: {
  children: React.ReactNode;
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

  return (
    <div className="min-h-screen bg-[#f4f1e8] text-[#1f2933]">
      <header className="border-b border-[#d7d0c3] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Newsroom OS</p>
            <h1 className="text-xl font-semibold text-[#132238]">{organization.name}</h1>
          </div>
          <nav className="flex flex-wrap gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.label} className="inline-flex items-center gap-2 border border-[#d7d0c3] bg-[#fbfaf6] px-3 py-2 text-sm font-medium hover:bg-[#eef4f4]" href={`/app/${organization.slug}${item.href}`}>
                  <Icon aria-hidden className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <form action={signOut}>
            <button className="border border-[#476a6f] px-3 py-2 text-sm font-semibold text-[#263642] hover:bg-[#eef4f4]" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </header>
      {children}
    </div>
  );
}