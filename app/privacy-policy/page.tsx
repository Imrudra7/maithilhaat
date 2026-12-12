import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy — MaithilHaat",
  description:
    "How MaithilHaat collects, uses, and protects your personal information, orders, and Google Sign-In data.",
};

const sections = [
  {
    title: "1. Information We Collect",
    body: [
      "Account Information: When you register or sign in (including via Google OAuth 2.0), we collect your name, email address, and optional profile details such as your phone number and saved delivery addresses.",
      "Order & Transaction Data: Items purchased, shipping address, billing totals, applied promo codes, and payment confirmation references.",
      "Device & Usage Signals: Basic technical logs (IP address, browser type, and session cookies) used strictly for security, fraud prevention, rate limiting, and site reliability.",
    ],
  },
  {
    title: "2. How We Use Your Information",
    body: [
      "To process, package, ship, and track your MaithilHaat orders and send transactional updates (order confirmation, dispatch, delivery, and password reset emails).",
      "To synchronize your shopping bag and saved wishlist seamlessly across devices once you sign in.",
      "To prevent unauthorized access, abuse, and duplicate transactions through idempotent security checks.",
    ],
  },
  {
    title: "3. Payment Security",
    body: [
      "All online payments are processed through PCI-DSS compliant payment gateways (Razorpay and verified UPI rails). MaithilHaat never stores your credit/debit card numbers, CVV, or UPI PINs on our servers.",
    ],
  },
  {
    title: "4. Google Sign-In & Third-Party Services",
    body: [
      "If you choose 'Continue with Google', we only request your basic identity profile (name and verified email address) to authenticate or link your existing MaithilHaat account. We do not access your contacts, Drive, or other Google services.",
      "We share only the minimum necessary delivery details (name, address, phone) with our shipping partners to fulfill your orders. We never sell or rent your personal data to third-party advertisers.",
    ],
  },
  {
    title: "5. Cookies & Local Storage",
    body: [
      "We use secure HTTP-only cookies for authentication sessions and browser local storage to preserve guest cart/wishlist items and your preferred Light/Dark theme.",
    ],
  },
  {
    title: "6. Your Rights & Data Deletion",
    body: [
      "You may view or update your profile and addresses anytime from your Collector Profile page. To request account deletion or a copy of your stored data, email us at support@maithilart.in from your registered email address and we will process it within 7 business days.",
    ],
  },
  {
    title: "7. Contact & Grievance Officer",
    body: [
      "For any privacy questions or concerns under the Information Technology Act, 2000 and applicable Indian data protection laws, please contact MaithilHaat Support at support@maithilart.in (Darbhanga, Bihar — 846004).",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-background pb-20 pt-8 sm:pt-12">
      <div className="container mx-auto max-w-4xl space-y-8 px-4">
        <header className="mh-surface-elevated relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <p className="mh-eyebrow inline-flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            Legal · Data Protection
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Effective Date: December 2026 · Applies to <span className="font-mono text-foreground">maithilart.in</span> and
            all MaithilHaat services.
          </p>
        </header>

        <div className="mh-surface space-y-8 rounded-3xl p-6 sm:p-10">
          {sections.map((sec) => (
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
            Also review our{" "}
            <Link href="/terms" className="font-medium text-indigo-500 underline-offset-4 hover:underline">
              Terms &amp; Conditions
            </Link>{" "}
            and{" "}
            <Link href="/about" className="font-medium text-indigo-500 underline-offset-4 hover:underline">
              About MaithilHaat
            </Link>
            .
          </div>
        </div>
      </div>
    </main>
  );
}
