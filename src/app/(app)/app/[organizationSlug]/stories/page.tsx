export default function StoriesPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <section className="border border-[#d7d0c3] bg-white p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Editorial</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#132238]">Stories</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {['Pitch queue', 'Review desk', 'Ready to publish'].map((lane) => (
            <div key={lane} className="min-h-56 border border-[#e1dbd0] bg-[#fbfaf6] p-4">
              <h3 className="font-semibold text-[#132238]">{lane}</h3>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}