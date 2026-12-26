import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us — MaithilHaat",
  description:
    "Reach MaithilHaat support for order tracking, custom Mithila art commissions, artist onboarding, and refunds.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-background pb-20 pt-8 sm:pt-12">
      <div className="container mx-auto max-w-4xl space-y-8 px-4">
        <header className="mh-surface-elevated relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <p className="mh-eyebrow inline-flex items-center gap-2">
            <Mail className="h-3.5 w-3.5" />
            Support &amp; Studio Desk
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Contact MaithilHaat
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Questions about an artwork, order status, custom framing, or artist partnership? Our studio team responds within 24 business hours.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="mh-surface rounded-3xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Mail className="h-4 w-4 text-indigo-400" />
              Customer &amp; Order Support
            </div>
            <p className="font-mono text-sm text-indigo-400">support@maithilart.in</p>
            <p className="text-xs text-zinc-400">
              Include your Order ID for faster assistance with tracking, cancellations, or refunds.
            </p>
          </div>

          <div className="mh-surface rounded-3xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Clock className="h-4 w-4 text-indigo-400" />
              Support Hours
            </div>
            <p className="text-sm text-foreground">Monday – Saturday, 10:00 AM – 7:00 PM IST</p>
            <p className="text-xs text-zinc-400">Closed on national holidays.</p>
          </div>

          <div className="mh-surface rounded-3xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <MapPin className="h-4 w-4 text-indigo-400" />
              Studio Origin
            </div>
            <p className="text-sm text-foreground">Mithila Craft Hub, Bihar, India</p>
            <p className="text-xs text-zinc-400">
              Direct-from-artisan dispatch across all serviceable Indian pin codes.
            </p>
          </div>

          <div className="mh-surface rounded-3xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <ShieldCheck className="h-4 w-4 text-indigo-400" />
              Policies &amp; Compliance
            </div>
            <div className="flex flex-wrap gap-3 text-xs">
              <Link href="/shipping-policy" className="text-indigo-400 hover:underline">
                Shipping Policy
              </Link>
              <Link href="/refund-policy" className="text-indigo-400 hover:underline">
                Refund Policy
              </Link>
              <Link href="/privacy-policy" className="text-indigo-400 hover:underline">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-indigo-400 hover:underline">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
