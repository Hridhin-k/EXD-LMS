"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Building2, Info, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const isConfigured =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const ERROR_MESSAGES: Record<string, string> = {
  auth_callback_failed: "Sign-in failed. Please try again.",
  account_inactive: "Your account is inactive. Contact your administrator.",
  not_invited:
    "Your email has not been invited. Ask an admin to send you an invitation.",
};

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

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
    <main className="flex w-full flex-col gap-8">
      <header className="flex flex-col items-center gap-2 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent shadow-elevated">
          <Building2 className="h-7 w-7 text-accent-foreground" />
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-accent">LMS</h1>
        <p className="text-sm text-muted-foreground">
          Enterprise Leave &amp; Attendance Management
        </p>
      </header>

      <section className="cinematic-panel shadow-elevated relative flex flex-col gap-6 overflow-hidden rounded-2xl p-6 sm:p-8">
        <div className="absolute left-0 top-0 h-1 w-full bg-accent" />

        <div>
          <p className="cinematic-section-title mb-2">Authentication</p>
          <h2 className="text-lg font-semibold text-foreground">Sign in</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back. Sign in with your invited Google work account to
            continue to your dashboard.
          </p>
        </div>

        {!isConfigured && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Add your Supabase URL and anon key to{" "}
            <code className="text-xs">.env.local</code> to enable sign-in.
          </div>
        )}

        <Button
          className="w-full"
          size="lg"
          variant="secondary"
          onClick={handleGoogleSignIn}
          disabled={loading || !isConfigured}
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <GoogleIcon />
          )}
          {loading ? "Redirecting…" : "Sign in with Google"}
        </Button>

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-center text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex gap-3 rounded-lg border border-accent-container/10 bg-accent-container/5 p-4">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-accent-container" />
          <p className="text-sm leading-relaxed text-muted-foreground">
            <strong className="text-accent-container">Invite-only:</strong>{" "}
            Access is strictly managed. Contact your administrator if you need
            an invitation.
          </p>
        </div>
      </section>

      <footer className="text-center">
        <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground/60">
          LMS · Leave &amp; Attendance
        </p>
      </footer>
    </main>
  );
}

function LoginSkeleton() {
  return (
    <main className="flex w-full flex-col gap-6">
      <div className="flex flex-col items-center gap-3">
        <Skeleton className="h-12 w-12 rounded-xl" />
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-4 w-56" />
      </div>
      <Skeleton className="h-72 w-full rounded-xl" />
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginForm />
    </Suspense>
  );
}
