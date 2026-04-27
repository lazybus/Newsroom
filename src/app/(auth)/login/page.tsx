import Link from "next/link";

import { sendMagicLink, signInWithPassword } from "@/app/(auth)/actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-6 py-10 text-[#1f2933]">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl gap-8 lg:grid-cols-[1fr_420px] lg:items-center">
        <section className="space-y-7">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">
            Newsroom OS
          </p>
          <div className="max-w-2xl space-y-4">
            <h1 className="text-4xl font-semibold leading-tight text-[#132238] sm:text-5xl">
              Production planning for local publishers.
            </h1>
            <p className="max-w-xl text-lg leading-8 text-[#52616b]">
              Stories, assets, freelancers, print editions, advertisers, directory listings, and house-style review in one tenant-secured workspace.
            </p>
          </div>
          <div className="grid max-w-3xl gap-3 sm:grid-cols-3">
            {["Daily story flow", "Asset pairing", "Style guide AI"].map((item) => (
              <div key={item} className="border border-[#d7d0c3] bg-white/70 p-4 text-sm font-medium text-[#263642]">
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="border border-[#d8d3c7] bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-[#132238]">Sign in</h2>
            <p className="mt-2 text-sm text-[#637381]">Use your publication account.</p>
          </div>

          {params.error ? (
            <p className="mb-4 border border-[#e89a9a] bg-[#fff1f1] px-3 py-2 text-sm text-[#8a1f1f]">
              {decodeURIComponent(params.error)}
            </p>
          ) : null}
          {params.message ? (
            <p className="mb-4 border border-[#9bc7a5] bg-[#effaf1] px-3 py-2 text-sm text-[#1f6b35]">
              Magic link sent. Check your email.
            </p>
          ) : null}

          <form action={signInWithPassword} className="space-y-4">
            <label className="block text-sm font-medium text-[#263642]">
              Email
              <input className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="email" type="email" required />
            </label>
            <label className="block text-sm font-medium text-[#263642]">
              Password
              <input className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="password" type="password" minLength={8} required />
            </label>
            <button className="w-full bg-[#132238] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#243b53]" type="submit">
              Sign in
            </button>
          </form>

          <form action={sendMagicLink} className="mt-4 border-t border-[#e5e0d7] pt-4">
            <label className="block text-sm font-medium text-[#263642]">
              Magic link email
              <input className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="email" type="email" required />
            </label>
            <button className="mt-3 w-full border border-[#476a6f] px-4 py-2.5 text-sm font-semibold text-[#263642] hover:bg-[#eef4f4]" type="submit">
              Send magic link
            </button>
          </form>

          <p className="mt-5 text-sm text-[#637381]">
            Need an account? <Link className="font-semibold text-[#9b4d2e]" href="/signup">Create one</Link>
          </p>
        </section>
      </div>
    </main>
  );
}