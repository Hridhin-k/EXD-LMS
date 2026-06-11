import { NextResponse } from "next/server";
import { getProfile } from "@/lib/auth/get-profile";
import { ROLE_DASHBOARD_PATHS } from "@/lib/constants";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const { syncProfileAvatarFromAuth } = await import(
        "@/lib/actions/profile"
      );
      await syncProfileAvatarFromAuth();

      const profile = await getProfile();
      const destination = profile
        ? ROLE_DASHBOARD_PATHS[profile.role]
        : next;
      return NextResponse.redirect(`${origin}${destination}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
