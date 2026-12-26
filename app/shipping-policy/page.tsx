import type { Metadata } from "next";
import Link from "next/link";
import { Truck } from "lucide-react";
import { LEGAL_META } from "@/lib/legal/content";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy — MaithilHaat",
  description:
    "Dispatch timelines, insured artisan packaging, delivery charges, and shipment tracking across India.",
};

const SECTIONS = [
  {
    title: "1. Processing & Dispatch Timelines",
    points: [
      "All handcrafted Madhubani artworks, Mithila textiles, and bamboo/sikki decor are carefully inspected and packed at our studio before dispatch.",
      "Ready-to-ship items are dispatched within 2–3 business days of order confirmation. Made-to-order or custom-framed artworks may take 5–7 business days.",
    ],
  },
  {
    title: "2. Delivery Timelines Across India",
    points: [
      "Metro cities: 4–6 business days after dispatch.",
      "Rest of India: 6–9 business days depending on pin-code serviceability.",
      "Remote or North-East pin codes may require 8–12 business days.",
    ],
  },
  {
    title: "3. Shipping Charges & Packaging",
    points: [
      "Shipping charges (if applicable) are calculated transparently at checkout before payment.",
      "Fragile artworks and framed pieces are shipped in multi-layer protective tubes or cushioned corrugated boxes with transit insurance.",
    ],
  },
  {
    title: "4. Order Tracking & Delays",
    points: [
      "Once shipped, tracking details are sent to your registered email and visible under My Orders.",
      "For shipment assistance, contact support@maithilart.in with your Order ID.",
    ],
  },
];

export default function ShippingPolicyPage() {
  return (
    <main className="min-h-screen bg-background pb-20 pt-8 sm:pt-12">
      <div className="container mx-auto max-w-4xl space-y-8 px-4">
        <header className="mh-surface-elevated relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <p className="mh-eyebrow inline-flex items-center gap-2">
            <Truck className="h-3.5 w-3.5" />
            Fulfillment · Logistics
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Shipping &amp; Delivery Policy
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Effective Date: {LEGAL_META.effectiveDate} · Applies to all orders placed on{" "}
            <span className="font-mono text-foreground">{LEGAL_META.domain}</span>.
          </p>
        </header>

        <div className="mh-surface space-y-8 rounded-3xl p-6 sm:p-10">
          {SECTIONS.map((sec) => (
            <section key={sec.title} className="space-y-3">
              <h2 className="text-lg font-semibold text-foreground sm:text-xl">{sec.title}</h2>
              <ul className="space-y-2.5 text-sm leading-7 text-zinc-400">
                {sec.points.map((pt) => (
                  <li key={pt} className="flex gap-2.5">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <div className="border-t border-foreground/10 pt-6 text-xs text-zinc-500 flex flex-wrap gap-4">
            <Link href="/refund-policy" className="text-indigo-400 hover:underline">
              Cancellation &amp; Refund Policy →
            </Link>
            <Link href="/contact" className="text-indigo-400 hover:underline">
              Contact Support →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
