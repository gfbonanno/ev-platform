export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <span className="text-xs font-semibold uppercase tracking-widest text-brand-600">
        Marketing × Astrología
      </span>
      <h1 className="font-display text-5xl text-ink">Emily-Viktoria</h1>
      <p className="text-lg text-ink-muted">
        Paleta Granada + Lavanda lista. Las landings llegan en los próximos
        milestones.
      </p>
      <div className="flex gap-3" aria-hidden="true">
        <span className="size-10 rounded-pill bg-brand-500" />
        <span className="size-10 rounded-pill bg-accent-500" />
        <span className="size-10 rounded-pill bg-sun-400" />
        <span className="size-10 rounded-pill bg-ink" />
      </div>
    </main>
  );
}
