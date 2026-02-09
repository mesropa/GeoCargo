// app/[locale]/dashboard/loading.tsx
export default function LoadingDashboard() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl">
        <div className="h-5 w-40 animate-pulse rounded bg-white/10" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="h-28 animate-pulse rounded-2xl bg-white/10" />
          <div className="h-28 animate-pulse rounded-2xl bg-white/10" />
          <div className="h-28 animate-pulse rounded-2xl bg-white/10" />
          <div className="h-28 animate-pulse rounded-2xl bg-white/10" />
        </div>
      </div>
    </div>
  );
}
