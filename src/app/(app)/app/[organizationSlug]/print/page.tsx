export default function PrintPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <section className="border border-[#d7d0c3] bg-white p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#476a6f]">Press planning</p>
        <h2 className="mt-2 text-2xl font-semibold text-[#132238]">Print editions</h2>
        <div className="mt-5 grid gap-2 md:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="min-h-32 border border-[#e1dbd0] bg-[#fbfaf6] p-3 text-sm font-medium text-[#263642]">
              Page {index + 1}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}