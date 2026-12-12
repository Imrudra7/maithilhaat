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

interface GoogleSignInButtonProps {
  text?: "signin_with" | "signup_with" | "continue_with";
  redirectPath?: string | null;
}

export function GoogleSignInButton({
  text = "continue_with",
  redirectPath = null,
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const { login } = useAuth();
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const [busy, setBusy] = useState(false);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || "";

  useEffect(() => {
    if (!clientId || !buttonRef.current) return;

    let cancelled = false;

    const initButton = () => {
      if (cancelled || !buttonRef.current || !window.google?.accounts?.id) return;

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

      buttonRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "filled_black",
        size: "large",
        shape: "rectangular",
        text,
        width: Math.min(360, buttonRef.current.offsetWidth || 340),
      });
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existingScript) {
      if (window.google?.accounts?.id) {
        initButton();
      } else {
        existingScript.addEventListener("load", initButton);
      }
      return () => {
        cancelled = true;
        existingScript.removeEventListener("load", initButton);
      };
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initButton;
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [clientId, login, redirectPath, router, text]);

  if (!clientId) {
    return (
      <div className="rounded-xl border border-dashed border-white/[0.12] bg-zinc-950/50 px-3 py-2.5 text-center text-xs text-zinc-500">
        Google Sign-In ready — set <code className="text-zinc-300">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in <code className="text-zinc-300">.env.local</code>
      </div>
    );
  }

  return (
    <div className="relative flex w-full flex-col items-center">
      {busy && (
        <div className="mb-2 flex items-center gap-2 text-xs text-indigo-400">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Signing in with Google...
        </div>
      )}
      <div ref={buttonRef} className="flex w-full justify-center" />
    </div>
  );
}
