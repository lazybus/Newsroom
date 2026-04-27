export default function AssetsPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <section className="border border-[#d7d0c3] bg-white p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Media library</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#132238]">Assets</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {['Hero images', 'Galleries', 'Proof PDFs', 'Ad creative'].map((label) => (
            <div key={label} className="aspect-[4/3] border border-[#e1dbd0] bg-[#fbfaf6] p-4 text-sm font-medium text-[#263642]">
              {label}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}