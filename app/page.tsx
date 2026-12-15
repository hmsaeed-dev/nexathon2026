import { Feed } from "@/components/Feed";
import { PreferencePanel } from "@/components/PreferencePanel";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <header className="mb-8 border-b border-slate-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
          Nexathon 2026 · Adaptive Recommendation Engine
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          For You?! — Project Scaffold Ready
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Next.js + TypeScript + Azure SQL + Gemini API scaffold. Verify{" "}
          <code className="rounded bg-slate-900 px-1.5 py-0.5 text-amber-300">
            /api/health
          </code>{" "}
          for live database and Gemini status.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <Feed posts={[]} />
        </div>
        <div>
          <PreferencePanel />
        </div>
      </div>
    </main>
  );
}
