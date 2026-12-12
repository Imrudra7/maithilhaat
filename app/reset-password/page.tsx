"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LockKeyhole,
} from "lucide-react";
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
import { notify } from "@/lib/notify";

const resetSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" })
      .max(128, { message: "Password must be at most 128 characters" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";

  const [tokenState, setTokenState] = useState<"checking" | "valid" | "invalid">("checking");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [logoutAllDevices, setLogoutAllDevices] = useState(false);

  const form = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  useEffect(() => {
    let active = true;
    if (!token) {
      setTokenState("invalid");
      return;
    }

    authService
      .validateResetToken(token)
      .then((res) => {
        if (!active) return;
        setTokenState(res.valid ? "valid" : "invalid");
      })
      .catch(() => {
        if (active) setTokenState("invalid");
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function onSubmit(values: z.infer<typeof resetSchema>) {
    if (!token) return;
    setIsSubmitting(true);
    try {
      const res = await authService.resetPassword(token, values.newPassword, logoutAllDevices);
      setCompleted(true);
      notify.success("Password updated", { description: res.message });
      window.setTimeout(() => {
        router.replace("/login");
      }, 2000);
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Reset link is invalid or has expired.";
      notify.error("Password reset failed", { description: msg });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-[82vh] items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-foreground/[0.08] bg-zinc-900/65 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <Link
          href="/login"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </Link>

        {tokenState === "checking" && (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
            <p className="text-sm text-zinc-400">Verifying your reset link...</p>
          </div>
        )}

        {tokenState === "invalid" && (
          <div className="space-y-4 py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">Link expired or invalid</h1>
            <p className="text-sm text-zinc-400">
              This password reset link is no longer valid. Please request a fresh reset
              link to continue.
            </p>
            <Button asChild size="lg" className="mt-2 h-11 w-full rounded-xl">
              <Link href="/forgot-password">Request New Reset Link</Link>
            </Button>
          </div>
        )}

        {tokenState === "valid" && completed && (
          <div className="space-y-4 py-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">Password Reset Complete</h1>
            <p className="text-sm text-zinc-400">
              Your password has been updated. Redirecting you to Sign In...
            </p>
            <Button asChild size="lg" className="mt-2 h-11 w-full rounded-xl">
              <Link href="/login">Go to Sign In</Link>
            </Button>
          </div>
        )}

        {tokenState === "valid" && !completed && (
          <>
            <div className="mb-6 space-y-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Set New Password
              </h1>
              <p className="text-sm text-zinc-400">
                Choose a strong password of at least 8 characters.
              </p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="newPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium text-zinc-300">
                        New Password
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            autoComplete="new-password"
                            {...field}
                            className="h-11 pl-10 pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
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
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium text-zinc-300">
                        Confirm Password
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            autoComplete="new-password"
                            {...field}
                            className="h-11 pl-10"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-foreground/[0.08] bg-zinc-950/50 p-3 text-xs text-zinc-300 hover:border-foreground/[0.14]">
                  <input
                    type="checkbox"
                    checked={logoutAllDevices}
                    onChange={(e) => setLogoutAllDevices(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-zinc-600 bg-zinc-900 accent-indigo-500"
                  />
                  <span>
                    <span className="font-medium text-zinc-200">
                      Log out from all signed-in devices
                    </span>
                    <span className="mt-0.5 block text-[11px] text-zinc-500">
                      Sign out active sessions on other browsers and phones after resetting your password.
                    </span>
                  </span>
                </label>

                <Button
                  type="submit"
                  size="lg"
                  className="mt-2 h-11 w-full rounded-xl font-semibold"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Updating password...
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" />
                      Update Password
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </>
        )}
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[80vh] items-center justify-center bg-background">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
