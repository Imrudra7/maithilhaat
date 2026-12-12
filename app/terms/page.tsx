import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions — MaithilHaat",
  description:
    "Terms of service governing purchases, handmade artwork provenance, shipping, cancellations, and refunds on MaithilHaat.",
};

const termsSections = [
  {
    title: "1. Acceptance of Terms",
    body: [
      "By accessing or placing an order on maithilart.in ('MaithilHaat'), you agree to be bound by these Terms & Conditions and our Privacy Policy. If you do not agree, please discontinue use of the platform.",
    ],
  },
  {
    title: "2. Handmade Artwork & Natural Variations",
    body: [
      "Every Madhubani painting, Sikki craft, and handloom piece on MaithilHaat is individually handcrafted by artisans. Subtle variations in brushwork, natural pigment tone, or weave texture are inherent hallmarks of authentic handmade art and are not considered defects.",
    ],
  },
  {
    title: "3. Pricing, Promo Codes & Payments",
    body: [
      "All prices are listed in Indian Rupees (INR) inclusive of applicable taxes unless stated otherwise. Promotional coupon codes are subject to minimum order value, per-user limits, global caps, and expiry dates.",
      "Orders are confirmed upon successful payment via Razorpay/UPI or upon Cash on Delivery confirmation. We reserve the right to cancel orders in case of obvious pricing errors or suspected fraudulent activity.",
    ],
  },
  {
    title: "4. Shipping, Cancellations & Returns",
    body: [
      "Orders are dispatched from our Darbhanga/Madhubani hub with protective archival packaging. Standard delivery across India takes 4–8 business days depending on destination pincode.",
      "Cancellations: You may cancel an order directly from your Order History before it is shipped.",
      "Damaged or Incorrect Items: If an artwork arrives damaged in transit or differs materially from your order, please email unboxing photos to support@maithilart.in within 48 hours of delivery for a free replacement or full refund.",
    ],
  },
  {
    title: "5. Intellectual Property",
    body: [
      "All original artwork designs, photography, branding, and site content belong to MaithilHaat and its partner artisans. Purchasing a physical artwork grants ownership of the physical piece, not commercial reproduction rights.",
    ],
  },
  {
    title: "6. Account Responsibility",
    body: [
      "You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account. Please notify support@maithilart.in immediately if you suspect unauthorized access.",
    ],
  },
  {
    title: "7. Governing Law & Jurisdiction",
    body: [
      "These Terms are governed by the laws of India. Any disputes arising from use of MaithilHaat shall be subject to the exclusive jurisdiction of the courts in Darbhanga, Bihar.",
    ],
  },
];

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
            Last Updated: December 2026 · MaithilHaat (<span className="font-mono text-foreground">maithilart.in</span>)
          </p>
        </header>

        <div className="mh-surface space-y-8 rounded-3xl p-6 sm:p-10">
          {termsSections.map((sec) => (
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
            <span className="font-mono text-indigo-500 dark:text-indigo-400">support@maithilart.in</span> or read our{" "}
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
