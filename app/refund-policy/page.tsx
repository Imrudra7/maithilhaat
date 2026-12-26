import type { Metadata } from "next";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { LEGAL_META } from "@/lib/legal/content";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy — MaithilHaat",
  description:
    "Order cancellation window, damaged-in-transit replacement process, and Razorpay refund timelines.",
};

const SECTIONS = [
  {
    title: "1. Order Cancellation",
    points: [
      "Orders can be cancelled before they move to the Packed/Shipped stage by contacting support@maithilart.in or through your My Orders page.",
      "Once an artwork has been packed or handed over to the courier partner, cancellation is not possible.",
    ],
  },
  {
    title: "2. Damaged, Defective, or Wrong Item",
    points: [
      "Because each piece is handcrafted by Mithila artisans, minor variations in brushwork and natural texture are normal and authentic.",
      "If your package arrives damaged or you receive an incorrect item, please share an unboxing video/photo within 48 hours of delivery at support@maithilart.in.",
      "After verification, we will arrange a free replacement or a full refund.",
    ],
  },
  {
    title: "3. Refund Processing Timeline",
    points: [
      "Approved refunds for prepaid orders (UPI, Card, NetBanking via Razorpay) are initiated within 2 business days.",
      "Depending on your bank or payment provider, the refunded amount reflects in your original payment method within 5–7 business days.",
    ],
  },
  {
    title: "4. Non-Returnable Items",
    points: [
      "Custom-commissioned artworks or personalized pieces cannot be returned unless damaged in transit.",
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen bg-background pb-20 pt-8 sm:pt-12">
      <div className="container mx-auto max-w-4xl space-y-8 px-4">
        <header className="mh-surface-elevated relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <p className="mh-eyebrow inline-flex items-center gap-2">
            <RotateCcw className="h-3.5 w-3.5" />
            Buyer Protection · Refunds
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Cancellation &amp; Refund Policy
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Effective Date: {LEGAL_META.effectiveDate} · Applies to{" "}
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
            <Link href="/shipping-policy" className="text-indigo-400 hover:underline">
              Shipping &amp; Delivery Policy →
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
