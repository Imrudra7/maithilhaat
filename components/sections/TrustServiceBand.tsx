import { CreditCard, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import Reveal from "@/components/motion/Reveal";

const trustItems = [
  {
    title: "Authentic Handmade",
    copy: "Verified Mithila artwork & craft origin on every SKU.",
    Icon: ShieldCheck,
  },
  {
    title: "Protective Packaging",
    copy: "Museum-grade wrapping for delicate paintings, clay & weaves.",
    Icon: PackageCheck,
  },
  {
    title: "Encrypted Checkout",
    copy: "Idempotent UPI, Razorpay cards, and Cash on Delivery.",
    Icon: CreditCard,
  },
  {
    title: "Tracked Dispatch",
    copy: "Real-time order journey from studio packing to doorstep.",
    Icon: Truck,
  },
];

export default function TrustServiceBand() {
  return (
    <section className="border-t border-foreground/[0.06] bg-zinc-950/60 py-12 md:py-16">
      <div className="container mx-auto px-3 sm:px-4">
        <Reveal>
          <div className="mb-7 max-w-xl sm:mb-8">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-indigo-400">
              Collector Guarantee
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Built for peace of mind
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {trustItems.map((item) => (
              <div
                key={item.title}
                className="mh-card-hover rounded-2xl border border-foreground/[0.08] bg-zinc-900/55 p-4 backdrop-blur-xl sm:p-5"
              >
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/15 text-indigo-300 sm:mb-4 sm:h-10 sm:w-10">
                  <item.Icon className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-foreground sm:text-base">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-zinc-400 sm:mt-1.5 sm:text-sm sm:leading-6">
                  {item.copy}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
