import Link from "next/link";

import { signUpWithPassword } from "@/app/(auth)/actions";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-6 py-10 text-[#1f2933]">
      <section className="mx-auto max-w-md border border-[#d8d3c7] bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-[#132238]">Create your newsroom</h1>
        <p className="mt-2 text-sm leading-6 text-[#637381]">
          Start with a secure organization account. You can invite editors, designers, freelancers, and business staff after setup.
        </p>

        {params.error ? (
          <p className="mt-4 border border-[#e89a9a] bg-[#fff1f1] px-3 py-2 text-sm text-[#8a1f1f]">
            {decodeURIComponent(params.error)}
          </p>
        ) : null}

        <form action={signUpWithPassword} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-[#263642]">
            Email
            <input className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="email" type="email" required />
          </label>
          <label className="block text-sm font-medium text-[#263642]">
            Password
            <input className="mt-1 w-full border border-[#cfd7df] px-3 py-2 outline-none focus:border-[#476a6f]" name="password" type="password" minLength={8} required />
          </label>
          <button className="w-full bg-[#132238] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#243b53]" type="submit">
            Create account
          </button>
        </form>

        <p className="mt-5 text-sm text-[#637381]">
          Already invited? <Link className="font-semibold text-[#9b4d2e]" href="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}