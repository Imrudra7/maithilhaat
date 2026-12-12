import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // 16px (text-base) on mobile prevents iOS Safari auto-zoom; tightens cleanly to text-sm on md+
        "h-11 md:h-10 w-full min-w-0 rounded-lg border border-foreground/10 bg-zinc-900/75 px-3 py-2 text-base md:text-sm text-zinc-100 shadow-xs transition-[border-color,box-shadow,background-color] outline-none placeholder:text-zinc-500 selection:bg-indigo-500/35 selection:text-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-zinc-200 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "hover:border-foreground/20 focus-visible:border-indigo-500/70 focus-visible:bg-zinc-900 focus-visible:ring-2 focus-visible:ring-indigo-500/25",
        "aria-invalid:border-red-500/60 aria-invalid:ring-red-500/20",
        className
      )}
      {...props}
    />
  );
}

export { Input };
