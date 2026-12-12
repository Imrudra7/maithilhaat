"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authService } from "@/lib/services/auth-service";
import { useAuth } from "@/context/AuthContext";
import { notify } from "@/lib/notify";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              shape?: "rectangular" | "pill" | "circle" | "square";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              width?: number;
            }
          ) => void;
        };
      };
    };
  }
}

function GoogleLogo({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.29v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
      />
    </svg>
  );
}

interface GoogleSignInButtonProps {
  text?: "signin_with" | "signup_with" | "continue_with";
  redirectPath?: string | null;
}

const LABEL_MAP: Record<NonNullable<GoogleSignInButtonProps["text"]>, string> = {
  continue_with: "Continue with Google",
  signin_with: "Sign in with Google",
  signup_with: "Sign up with Google",
};

export function GoogleSignInButton({
  text = "continue_with",
  redirectPath = null,
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const { login } = useAuth();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const gsiRef = useRef<HTMLDivElement | null>(null);
  const [busy, setBusy] = useState(false);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || "";

  useEffect(() => {
    if (!clientId || !wrapperRef.current || !gsiRef.current) return;

    let cancelled = false;
    let initialized = false;

    const renderGsi = () => {
      if (cancelled || !wrapperRef.current || !gsiRef.current || !window.google?.accounts?.id) {
        return;
      }

      if (!initialized) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response.credential) {
              notify.error("Google Sign-In failed", {
                description: "No credential returned by Google.",
              });
              return;
            }
            setBusy(true);
            try {
              const res = await authService.googleLogin(response.credential);
              login(res);
              notify.success("Signed in with Google", {
                description: res.message || "Welcome to MaithilHaat!",
              });
              router.replace(redirectPath || "/");
            } catch (error: unknown) {
              const msg =
                (error as { response?: { data?: { message?: string } } })?.response?.data
                  ?.message || "Could not sign in with Google. Please try again.";
              notify.error("Google Sign-In failed", { description: msg });
            } finally {
              setBusy(false);
            }
          },
        });
        initialized = true;
      }

      const targetWidth = Math.max(220, Math.min(400, Math.round(wrapperRef.current.offsetWidth)));
      gsiRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(gsiRef.current, {
        theme: "filled_black",
        size: "large",
        shape: "rectangular",
        text,
        width: targetWidth,
      });
    };

    const observer = new ResizeObserver(() => {
      if (window.google?.accounts?.id) {
        renderGsi();
      }
    });
    observer.observe(wrapperRef.current);

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existingScript) {
      if (window.google?.accounts?.id) {
        renderGsi();
      } else {
        existingScript.addEventListener("load", renderGsi);
      }
      return () => {
        cancelled = true;
        observer.disconnect();
        existingScript.removeEventListener("load", renderGsi);
      };
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = renderGsi;
    document.head.appendChild(script);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [clientId, login, redirectPath, router, text]);

  if (!clientId) {
    return (
      <div className="rounded-xl border border-dashed border-foreground/[0.12] bg-zinc-950/50 px-3 py-2.5 text-center text-xs text-zinc-500">
        Google Sign-In ready — set <code className="text-zinc-300">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in <code className="text-zinc-300">.env.local</code>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className="group relative h-11 w-full overflow-hidden rounded-xl"
    >
      {/* Sleek dark-mode native visual button */}
      <div
        aria-hidden="true"
        className="flex h-full w-full items-center justify-center gap-2.5 rounded-xl border border-foreground/[0.12] bg-zinc-950/80 px-4 text-sm font-medium text-zinc-100 shadow-sm transition-all duration-200 group-hover:border-indigo-400/50 group-hover:bg-zinc-900 group-hover:text-foreground group-active:scale-[0.99]"
      >
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
            <span>Signing in with Google...</span>
          </>
        ) : (
          <>
            <GoogleLogo />
            <span>{LABEL_MAP[text]}</span>
          </>
        )}
      </div>

      {/* Official Google GIS click target overlaid cleanly */}
      {!busy && (
        <div
          ref={gsiRef}
          className="absolute inset-0 z-10 flex items-center justify-center opacity-[0.001] cursor-pointer"
        />
      )}
    </div>
  );
}
