import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";

const shopLinks = [
  { href: "/shop", label: "All Artworks" },
  { href: "/wishlist", label: "Saved Wishlist" },
  { href: "/cart", label: "Shopping Bag" },
  { href: "/about", label: "About MaithilHaat" },
];

const accountLinks = [
  { href: "/orders", label: "Track Orders" },
  { href: "/profile", label: "Collector Profile" },
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Create Account" },
];

export default function Footer() {
  return (
    <footer className="relative mt-auto border-t border-foreground/[0.08] bg-background text-zinc-400">
      <div className="mh-accent-line h-px w-full opacity-60" />

      <div className="container mx-auto px-4 py-12 md:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-400/30 bg-gradient-to-br from-indigo-500 to-violet-600 font-mono text-xs font-bold text-white">
                MH
              </span>
              <span className="text-base font-semibold tracking-tight text-foreground">
                Maithil<span className="text-indigo-400">Haat</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-6 text-zinc-400">
              Curated Madhubani paintings, Sikki craft, Maithili handloom, and artisan delicacies delivered with craft provenance.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-foreground/[0.08] bg-zinc-900/70 px-3 py-1 text-xs text-zinc-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              100% Artisan Verified
            </div>
          </div>

          {/* Storefront */}
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              Storefront
            </h3>
            <ul className="space-y-2.5 text-sm">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1 text-zinc-400 transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              Collector Account
            </h3>
            <ul className="space-y-2.5 text-sm">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1 text-zinc-400 transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Origin & Support */}
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              Studio &amp; Support
            </h3>
            <div className="rounded-xl border border-foreground/[0.08] bg-zinc-900/50 p-4 text-xs leading-6">
              <p className="font-medium text-zinc-200">Darbhanga &amp; Madhubani Hub</p>
              <p className="text-zinc-400">Bihar, India — 846004</p>
              <p className="mt-2 font-mono text-indigo-500 dark:text-indigo-300">support@maithilart.in</p>
              <Link
                href="/shop"
                className="mt-3 inline-flex items-center gap-1 font-medium text-foreground hover:text-indigo-300"
              >
                Browse latest drop <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-foreground/[0.06] pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} MaithilHaat. Crafted for Bihar&apos;s finest folk art.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="transition-colors hover:text-foreground">
              About
            </Link>
            <Link href="/contact" className="transition-colors hover:text-foreground">
              Contact
            </Link>
            <Link href="/shipping-policy" className="transition-colors hover:text-foreground">
              Shipping Policy
            </Link>
            <Link href="/refund-policy" className="transition-colors hover:text-foreground">
              Refund Policy
            </Link>
            <Link href="/privacy-policy" className="transition-colors hover:text-foreground">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-foreground">
              Terms &amp; Conditions
            </Link>
            <span className="hidden font-mono text-[11px] sm:inline">· UPI · Razorpay · COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
