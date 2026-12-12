"use client";

import { Toaster as Sonner } from "sonner";
import { useTheme } from "next-themes";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme();
  return (
    <Sonner
      theme={resolvedTheme === "light" ? "light" : "dark"}
      className="toaster group"
      expand
      visibleToasts={4}
      offset="76px"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:w-[calc(100vw-24px)] group-[.toaster]:max-w-[420px] group-[.toaster]:overflow-hidden group-[.toaster]:rounded-xl group-[.toaster]:border group-[.toaster]:border-foreground/10 group-[.toaster]:!bg-popover/95 group-[.toaster]:p-3.5 group-[.toaster]:pl-4 group-[.toaster]:!text-zinc-100 group-[.toaster]:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85)] group-[.toaster]:backdrop-blur-2xl group-[.toaster]:before:absolute group-[.toaster]:before:inset-y-0 group-[.toaster]:before:left-0 group-[.toaster]:before:w-1 group-[.toaster]:before:bg-indigo-500 group-[.toaster]:before:content-['']",
          success:
            "group-[.toaster]:before:!bg-emerald-500 group-[.toaster]:!border-emerald-500/20",
          error:
            "group-[.toaster]:before:!bg-red-500 group-[.toaster]:!border-red-500/25",
          warning:
            "group-[.toaster]:before:!bg-amber-500 group-[.toaster]:!border-amber-500/25",
          info:
            "group-[.toaster]:before:!bg-indigo-500 group-[.toaster]:!border-indigo-500/25",
          loading:
            "group-[.toaster]:before:!bg-violet-500 group-[.toaster]:!border-foreground/12",
          icon:
            "group-[.toast]:mr-2.5 group-[.toast]:flex group-[.toast]:h-8 group-[.toast]:w-8 group-[.toast]:items-center group-[.toast]:justify-center group-[.toast]:rounded-lg group-[.toast]:border group-[.toast]:border-foreground/10 group-[.toast]:bg-zinc-800/80",
          title: "group-[.toast]:text-sm group-[.toast]:font-semibold group-[.toast]:!text-zinc-100",
          description:
            "group-[.toast]:mt-0.5 group-[.toast]:text-xs group-[.toast]:font-normal group-[.toast]:leading-5 group-[.toast]:!text-zinc-400",
          actionButton:
            "group-[.toast]:rounded-lg group-[.toast]:bg-indigo-500 group-[.toast]:px-3 group-[.toast]:text-xs group-[.toast]:font-semibold group-[.toast]:text-white",
          cancelButton:
            "group-[.toast]:rounded-lg group-[.toast]:bg-zinc-800 group-[.toast]:text-xs group-[.toast]:font-semibold group-[.toast]:text-zinc-300",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
