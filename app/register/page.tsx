"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { notify } from "@/lib/notify";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { authService } from "@/lib/services/auth-service";
import TurnstileWidget from "@/components/TurnstileWidget";
import { PRIVACY_POLICY_SECTIONS, TERMS_SECTIONS } from "@/lib/legal/content";
import {
  Eye,
  EyeOff,
  FileText,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserPlus,
  UserRound,
  X,
} from "lucide-react";

const registerSchema = z.object({
  fullName: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  termsAccepted: z
    .boolean()
    .refine((val) => val === true, "Please accept Terms & Conditions"),
});

function getErrorMessage(error: unknown, fallback: string) {
  if (error && typeof error === "object" && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message || fallback;
  }
  return fallback;
}

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", password: "", termsAccepted: false },
  });

  async function onSubmit(values: z.infer<typeof registerSchema>) {
    setIsLoading(true);
    try {
      await authService.register({ ...values, turnstileToken } as typeof values & { turnstileToken?: string });
      notify.success("Account created", {
        description: "Your MaithilHaat account is ready. Please sign in.",
      });
      router.push("/login");
    } catch (error: unknown) {
      notify.error("Registration failed", {
        description: getErrorMessage(error, "Something went wrong. Please retry."),
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-background">
      <div className="mh-grid-bg pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden p-5 pr-0 lg:block">
          <div className="relative h-full min-h-[560px] overflow-hidden rounded-2xl border border-foreground/10 bg-zinc-900">
            <Image
              src="/images/maithil-art-gallery-hero.png"
              alt="Maithil art gallery"
              fill
              priority
              sizes="52vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/35 to-zinc-950/20" />
            <div className="absolute bottom-10 left-10 right-10 max-w-md space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-zinc-950/75 px-3 py-1 text-xs text-zinc-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                Collector Membership
              </div>
              <h1 className="text-3xl font-semibold leading-tight text-foreground xl:text-4xl">
                Curate authentic Mithila craft for your home.
              </h1>
              <p className="text-sm text-zinc-300">
                Create a free account to manage delivery addresses, shortlist artworks, and track insured shipments.
              </p>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-[430px] space-y-6">
            <div className="space-y-2 text-center lg:text-left">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-400/30 bg-gradient-to-br from-indigo-500 to-violet-600 font-mono text-xs font-bold text-white">
                  MH
                </span>
                <span className="text-sm font-semibold text-foreground">MaithilHaat</span>
              </Link>
              <h2 className="pt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Create your account
              </h2>
              <p className="text-sm text-zinc-400">
                Join the Mithila artisan storefront in seconds
              </p>
            </div>

            <div className="mh-surface-elevated relative overflow-hidden rounded-2xl p-6">
              <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-medium text-zinc-300">
                          Full Name
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                            <Input
                              placeholder="Aarav Jha"
                              autoComplete="name"
                              {...field}
                              className="h-11 pl-10"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-medium text-zinc-300">
                          Email Address
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                            <Input
                              placeholder="name@example.com"
                              autoComplete="email"
                              {...field}
                              className="h-11 pl-10"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-medium text-zinc-300">
                          Password
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                            <Input
                              type={showPassword ? "text" : "password"}
                              placeholder="Minimum 8 characters"
                              autoComplete="new-password"
                              {...field}
                              className="h-11 pl-10 pr-10"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((value) => !value)}
                              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-zinc-400 hover:bg-foreground/5 hover:text-foreground"
                              aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="termsAccepted"
                    render={({ field }) => (
                      <FormItem className="flex items-start space-x-3 space-y-0 rounded-xl border border-foreground/[0.08] bg-zinc-950/60 p-3.5">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1">
                          <FormLabel className="cursor-pointer text-xs font-normal leading-5 text-zinc-300">
                            I agree to MaithilHaat{" "}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setLegalModal("terms");
                              }}
                              className="font-medium text-indigo-500 underline-offset-2 hover:underline dark:text-indigo-400"
                            >
                              Terms of Service
                            </button>{" "}
                            &amp;{" "}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setLegalModal("privacy");
                              }}
                              className="font-medium text-indigo-500 underline-offset-2 hover:underline dark:text-indigo-400"
                            >
                              Privacy Policy
                            </button>
                          </FormLabel>
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />

                  <TurnstileWidget onVerify={setTurnstileToken} />

                  <Button
                    type="submit"
                    size="lg"
                    className="h-11 w-full rounded-xl font-semibold"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Creating account...
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        Register Account
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </div>

            <p className="text-center text-sm text-zinc-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-indigo-400 hover:text-indigo-300 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>

      {/* Modern Responsive Legal Popup Modal */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLegalModal(null)}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mh-surface-elevated relative flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl"
          >
            <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />

            {/* Header */}
            <div className="flex items-center justify-between border-b border-foreground/[0.08] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-500 dark:text-indigo-400">
                  {legalModal === "terms" ? (
                    <FileText className="h-4 w-4" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                </span>
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    {legalModal === "terms" ? "Terms & Conditions" : "Privacy Policy"}
                  </h2>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    MaithilHaat · maithilart.in
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-foreground/10 text-zinc-400 transition hover:bg-foreground/[0.06] hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-xs leading-6 text-zinc-400 sm:px-6 sm:text-sm">
              {(legalModal === "terms" ? TERMS_SECTIONS : PRIVACY_POLICY_SECTIONS).map((sec) => (
                <div key={sec.title} className="space-y-1.5">
                  <p className="font-semibold text-foreground">{sec.title}</p>
                  {sec.body.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-foreground/[0.08] px-5 py-3.5 sm:px-6">
              <Link
                href={legalModal === "terms" ? "/terms" : "/privacy-policy"}
                target="_blank"
                className="text-xs font-medium text-indigo-500 underline-offset-4 hover:underline dark:text-indigo-400"
              >
                Open full page ↗
              </Link>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setLegalModal(null)}
                >
                  Close
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    form.setValue("termsAccepted", true, { shouldValidate: true });
                    setLegalModal(null);
                  }}
                >
                  I Agree
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
