"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, CheckCircle2, Loader2, Mail, Send } from "lucide-react";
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

const forgotSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
});

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const form = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: z.infer<typeof forgotSchema>) {
    setIsSubmitting(true);
    try {
      const res = await authService.forgotPassword(values.email);
      setSubmittedEmail(values.email);
      notify.success("Reset link requested", {
        description: res.message,
      });
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Could not process your request right now. Please try again.";
      notify.error("Request failed", { description: msg });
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

        {submittedEmail ? (
          <div className="space-y-4 text-center py-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">Check your email</h1>
            <p className="text-sm leading-relaxed text-zinc-400">
              If an account exists for{" "}
              <span className="font-medium text-zinc-200">{submittedEmail}</span>, we
              have sent a password reset link. The link expires in 30 minutes.
            </p>
            <div className="pt-3 flex flex-col gap-2">
              <Button asChild size="lg" className="h-11 w-full rounded-xl">
                <Link href="/login">Return to Sign In</Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs text-zinc-400 hover:text-foreground"
                onClick={() => setSubmittedEmail(null)}
              >
                Use a different email
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6 space-y-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Forgot Password
              </h1>
              <p className="text-sm text-zinc-400">
                Enter your registered email and we&apos;ll send you a secure reset link.
              </p>
            </div>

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
                            type="email"
                            placeholder="you@example.com"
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

                <Button
                  type="submit"
                  size="lg"
                  className="mt-2 h-11 w-full rounded-xl font-semibold"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending link...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Reset Link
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
