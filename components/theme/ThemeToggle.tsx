"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

const order = ["system", "light", "dark"] as const;

/** Cycles System → Light → Dark. Shows a stable placeholder until mounted to avoid hydration mismatch. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const current = (mounted ? theme : "system") as (typeof order)[number];
  const next = order[(order.indexOf(current) + 1) % order.length];
  const Icon = current === "light" ? Sun : current === "dark" ? Moon : Monitor;
  const label =
    current === "light" ? "Light theme" : current === "dark" ? "Dark theme" : "System theme";

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`${label} — switch to ${next}`}
      title={`${label} (tap for ${next})`}
      className={`mh-press relative flex h-9 w-9 items-center justify-center rounded-full border border-foreground/10 bg-foreground/[0.03] text-zinc-300 transition-colors hover:border-indigo-500/40 hover:text-indigo-500 ${className}`}
    >
      <Icon key={current} className="h-[17px] w-[17px] mh-fade-in" />
    </button>
  );
}
