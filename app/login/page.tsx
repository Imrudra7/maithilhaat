"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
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
import { authService } from "@/lib/services/auth-service";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import TurnstileWidget from "@/components/TurnstileWidget";
import { useAuth } from "@/context/AuthContext";
import { notify } from "@/lib/notify";
import { Eye, EyeOff, Loader2, LockKeyhole, LogIn, Mail, Sparkles } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" }),
});

function getErrorMessage(error: unknown, fallback: string) {
  if (error && typeof error === "object" && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message || fallback;
  }
  return fallback;
}

function getSafeRedirectPath() {
  if (typeof window === "undefined") return null;
  const redirect = new URLSearchParams(window.location.search).get("redirect");
  if (!redirect || !redirect.startsWith("/") || redirect.startsWith("//")) {
    return null;
  }
  return redirect;
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoggedIn, isLoading: authLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!authLoading && isLoggedIn) {
      router.replace(getSafeRedirectPath() ?? "/");
    }
  }, [isLoggedIn, authLoading, router]);

  useEffect(() => {
    if (authLoading || isLoggedIn || searchParams.get("reason") !== "cart") {
      return;
    }

    const toastKey = `maithilhaat:login-toast:${searchParams.get("reason")}:${
      searchParams.get("redirect") ?? ""
    }`;
    const lastShownAt = Number(sessionStorage.getItem(toastKey) ?? 0);
    const now = Date.now();
    if (now - lastShownAt < 1500) return;

    sessionStorage.setItem(toastKey, String(now));
    notify.info("Sign in to access your bag", {
      description: "You will be redirected automatically after signing in.",
    });
  }, [authLoading, isLoggedIn, searchParams]);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const [turnstileToken, setTurnstileToken] = useState("");

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setIsSubmitting(true);
    try {
      const response = await authService.login({ ...values, turnstileToken } as typeof values & { turnstileToken?: string });
      login(response);

      notify.success("Welcome back", {
        description: response.message || "Signed in successfully.",
      });

      const redirectPath = getSafeRedirectPath();
      if (redirectPath) {
        router.replace(redirectPath);
      } else {
        if (response.roles.includes("ADMIN")) {
          notify.info("Admin session active", {
            description: "Use HaatManager portal for administrative workflows.",
          });
        }
        router.replace("/");
      }
    } catch (error: unknown) {
      notify.error("Sign in failed", {
        description: getErrorMessage(error, "Please check your credentials"),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-background">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  return (
    <main className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-background">
      <div className="mh-grid-bg pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative grid min-h-[calc(100vh-4rem)] lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left Artwork Showcase Panel */}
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
                MaithilHaat Atelier
              </div>
              <h1 className="text-3xl font-semibold leading-tight text-foreground xl:text-4xl">
                Handmade stories from Bihar, delivered cleanly.
              </h1>
              <p className="text-sm text-zinc-300">
                Access your collector bag, live order tracking, and saved shipping preferences.
              </p>
            </div>
          </div>
        </section>

        {/* Right Sign-in Form */}
        <section className="flex items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full max-w-[420px] space-y-6">
            <div className="space-y-2 text-center lg:text-left">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-400/30 bg-gradient-to-br from-indigo-500 to-violet-600 font-mono text-xs font-bold text-white">
                  MH
                </span>
                <span className="text-sm font-semibold text-foreground">MaithilHaat</span>
              </Link>
              <h2 className="pt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Sign in to your account
              </h2>
              <p className="text-sm text-zinc-400">
                Enter your email and password to continue
              </p>
            </div>

            <div className="mh-surface-elevated relative overflow-hidden rounded-2xl p-6">
              <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                        <div className="flex items-center justify-between">
                          <FormLabel className="text-xs font-medium text-zinc-300">
                            Password
                          </FormLabel>
                          <Link
                            href="/forgot-password"
                            className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                          >
                            Forgot password?
                          </Link>
                        </div>
                        <FormControl>
                          <div className="relative">
                            <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                            <Input
                              type={showPassword ? "text" : "password"}
                              placeholder="••••••••"
                              autoComplete="current-password"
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

                  <TurnstileWidget onVerify={setTurnstileToken} />

                  <Button
                    type="submit"
                    size="lg"
                    className="mt-2 h-11 w-full rounded-xl font-semibold"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      <>
                        <LogIn className="h-4 w-4" />
                        Sign In
                      </>
                    )}
                  </Button>
                </form>
              </Form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-foreground/[0.08]" />
                <span className="text-[11px] uppercase tracking-wider text-zinc-500">
                  or continue with
                </span>
                <div className="h-px flex-1 bg-foreground/[0.08]" />
              </div>

              <GoogleSignInButton
                text="continue_with"
                redirectPath={getSafeRedirectPath()}
              />
            </div>

            <p className="text-center text-sm text-zinc-400">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-medium text-indigo-400 hover:text-indigo-300 hover:underline"
              >
                Create account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[80vh] items-center justify-center bg-background">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
