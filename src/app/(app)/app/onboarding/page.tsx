import { createOrganization } from "@/app/(app)/app/onboarding/actions";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-[#f4f1e8] px-6 py-10 text-[#1f2933]">
      <section className="mx-auto max-w-xl border border-[#d7d0c3] bg-white p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Organization</p>
        <h1 className="mt-4 text-3xl font-semibold text-[#132238]">Name your publication workspace.</h1>

        {params.error ? (
          <p className="mt-4 border border-[#e89a9a] bg-[#fff1f1] px-3 py-2 text-sm text-[#8a1f1f]">
            {decodeURIComponent(params.error)}
          </p>
        ) : null}

        <form action={createOrganization} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-[#263642]">
            Organization name
            <input className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="name" placeholder="Example County Press" required />
          </label>
          <label className="block text-sm font-medium text-[#263642]">
            URL slug
            <input className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="slug" placeholder="example-county-press" pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$" required />
          </label>
          <button className="bg-[#132238] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#243b53]" type="submit">
            Create workspace
          </button>
        </form>
      </section>
    </main>
  );
}