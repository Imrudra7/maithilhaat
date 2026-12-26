import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-background px-4 py-16">
      <div className="mh-surface-elevated max-w-md rounded-3xl p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
          <Compass className="h-6 w-6" />
        </div>
        <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">404 · Page Not Found</p>
        <h1 className="text-2xl font-semibold text-foreground">This artwork or page moved</h1>
        <p className="text-sm text-zinc-400">
          The link you followed may be outdated or the item is no longer listed in the gallery.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            Browse Gallery
          </Link>
        </div>
      </div>
    </main>
  );
}
