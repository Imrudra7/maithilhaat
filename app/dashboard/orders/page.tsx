"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function LegacyOrdersRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/orders");
  }, [router]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-background">
      <div className="flex items-center gap-3 text-sm text-zinc-400">
        <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
        <span>Redirecting to your orders...</span>
      </div>
    </main>
  );
}
