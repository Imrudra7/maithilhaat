/** Mithila "Matsya" (twin fish) emblem — the classic symbol of prosperity in Madhubani art. */
export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 text-white shadow-[0_6px_18px_-6px_rgba(200,71,42,0.7)] ring-1 ring-inset ring-white/25 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="h-[62%] w-[62%]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {/* upper fish */}
        <path d="M5 11c4-5 11-5 15 0-4 5-11 5-15 0z" />
        <path d="M20 11l5-3.2v6.4z" />
        <circle cx="9" cy="10.4" r="0.9" fill="currentColor" stroke="none" />
        {/* lower fish (mirrored) */}
        <path d="M27 21c-4-5-11-5-15 0 4 5 11 5 15 0z" />
        <path d="M12 21l-5-3.2v6.4z" />
        <circle cx="23" cy="20.4" r="0.9" fill="currentColor" stroke="none" />
        {/* bharni dots */}
        <path d="M11 11h0M14 11h0M18 21h0M21 21h0" strokeWidth="1.3" />
      </svg>
    </span>
  );
}

export function BrandWordmark({ sub = true }: { sub?: boolean }) {
  return (
    <span className="flex flex-col leading-none">
      <span className="font-display text-[17px] font-semibold tracking-tight text-foreground sm:text-lg">
        Maithil<span className="italic text-indigo-500 dark:text-indigo-400">Haat</span>
      </span>
      {sub && (
        <span className="mt-0.5 hidden font-mono text-[9px] font-medium tracking-[0.24em] text-zinc-500 sm:inline">
          MITHILA ATELIER
        </span>
      )}
    </span>
  );
}
