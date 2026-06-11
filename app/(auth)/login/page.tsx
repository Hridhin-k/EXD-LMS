"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

const isConfigured =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const ERROR_MESSAGES: Record<string, string> = {
  auth_callback_failed: "Sign-in failed. Please try again.",
  account_inactive: "Your account is inactive. Contact your administrator.",
  not_invited:
    "Your email has not been invited. Ask an admin to send you an invitation.",
};

function LoginForm() {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    urlError ? (ERROR_MESSAGES[urlError] ?? "Something went wrong.") : null
  );

  async function handleGoogleSignIn() {
    if (!isConfigured) {
      setError(
        "Supabase is not configured. Copy .env.local.example to .env.local and add your project credentials."
      );
      return;
    }
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
      <div className="mb-8 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-400">
          Attend
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          Sign in with your invited Google account to continue.
        </p>
      </div>

      {!isConfigured && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Add your Supabase URL and anon key to{" "}
          <code className="text-xs">.env.local</code> to enable sign-in.
        </div>
      )}

      <Button
        className="w-full"
        size="lg"
        onClick={handleGoogleSignIn}
        disabled={loading || !isConfigured}
      >
        {loading ? "Redirecting…" : "Continue with Google"}
      </Button>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-center text-sm text-red-700">
          {error}
        </p>
      )}

      <p className="mt-6 text-center text-xs text-stone-400">
        Access is invite-only. Contact your administrator if you need an
        invitation.
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
