import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { LEGAL_META, TERMS_SECTIONS } from "@/lib/legal/content";

export const metadata: Metadata = {
  title: "Terms & Conditions — MaithilHaat",
  description:
    "Terms of service governing purchases, handmade artwork provenance, shipping, cancellations, and refunds on MaithilHaat.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background pb-20 pt-8 sm:pt-12">
      <div className="container mx-auto max-w-4xl space-y-8 px-4">
        <header className="mh-surface-elevated relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <p className="mh-eyebrow inline-flex items-center gap-2">
            <FileText className="h-3.5 w-3.5" />
            Legal · Terms of Service
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Last Updated: {LEGAL_META.effectiveDate} · {LEGAL_META.brand} (
            <span className="font-mono text-foreground">{LEGAL_META.domain}</span>)
          </p>
        </header>

        <div className="mh-surface space-y-8 rounded-3xl p-6 sm:p-10">
          {TERMS_SECTIONS.map((sec) => (
            <section key={sec.title} className="space-y-3">
              <h2 className="text-lg font-semibold text-foreground sm:text-xl">{sec.title}</h2>
              <ul className="space-y-2.5 text-sm leading-7 text-zinc-400">
                {sec.body.map((paragraph, idx) => (
                  <li key={idx}>{paragraph}</li>
                ))}
              </ul>
            </section>
          ))}

          <div className="border-t border-foreground/[0.08] pt-6 text-xs text-zinc-500">
            Questions? Reach us at{" "}
            <span className="font-mono text-indigo-500 dark:text-indigo-400">{LEGAL_META.supportEmail}</span> or read
            our{" "}
            <Link href="/privacy-policy" className="font-medium text-indigo-500 underline-offset-4 hover:underline">
              Privacy Policy
            </Link>
            .
          </div>
        </div>
      </div>
    </main>
  );
}
