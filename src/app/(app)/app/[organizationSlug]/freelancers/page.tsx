export default function FreelancersPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <section className="border border-[#d7d0c3] bg-white p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Contributor desk</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#132238]">Freelancers</h2>
        <div className="mt-5 grid gap-3 lg:grid-cols-3">
          {['Available writers', 'Open assignments', 'Submissions to review'].map((label) => (
            <div key={label} className="border border-[#e1dbd0] bg-[#fbfaf6] p-4">
              <h3 className="font-semibold text-[#132238]">{label}</h3>
              <p className="mt-2 text-sm leading-6 text-[#52616b]">Roster, rates, deadlines, and restricted access build out from this module.</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}