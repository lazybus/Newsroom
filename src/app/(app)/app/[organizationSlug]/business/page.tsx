export default function BusinessPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <section className="border border-[#d7d0c3] bg-white p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Revenue operations</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#132238]">Business desk</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {['Advertisers', 'Classifieds', 'Phonebook'].map((label) => (
            <div key={label} className="border border-[#e1dbd0] bg-[#fbfaf6] p-4">
              <h3 className="font-semibold text-[#132238]">{label}</h3>
              <p className="mt-2 text-sm leading-6 text-[#52616b]">Accounts, listings, placements, renewals, and approvals live here.</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}