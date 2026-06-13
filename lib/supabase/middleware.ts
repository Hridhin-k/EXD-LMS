import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/types/database";
import { ROLE_DASHBOARD_PATHS } from "@/lib/constants";
import { canAccessRoute } from "@/lib/auth/permissions";
import type { Profile } from "@/lib/types/database";

const PUBLIC_ROUTES = ["/login", "/auth/callback"];
const AUTH_ROUTES = ["/login"];

function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return { url, key };
}

export async function updateSession(request: NextRequest) {
  const env = getSupabaseEnv();
  const { pathname } = request.nextUrl;

  if (!env) {
    if (pathname.startsWith("/login")) {
      return NextResponse.next({ request });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    env.url,
    env.key,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isPublicRoute = PUBLIC_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  if (!user && !isPublicRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  async function getRole(userId: string) {
    const { data } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .single();
    return (data as Pick<Profile, "role"> | null)?.role ?? null;
  }

  if (user && isAuthRoute) {
    const role = await getRole(user.id);
    const url = request.nextUrl.clone();
    url.pathname = role ? ROLE_DASHBOARD_PATHS[role] : "/login";
    return NextResponse.redirect(url);
  }

  if (user && pathname === "/") {
    const role = await getRole(user.id);
    if (role) {
      const url = request.nextUrl.clone();
      url.pathname = ROLE_DASHBOARD_PATHS[role];
      return NextResponse.redirect(url);
    }
  }

  if (user && !isPublicRoute) {
    const protectedPrefixes = [
      "/admin",
      "/manager",
      "/team-lead",
      "/employee",
    ];
    const isRoleRoute = protectedPrefixes.some((prefix) =>
      pathname.startsWith(prefix)
    );

    if (isRoleRoute) {
      const role = await getRole(user.id);
      if (role && !canAccessRoute(role, pathname)) {
        const url = request.nextUrl.clone();
        url.pathname = ROLE_DASHBOARD_PATHS[role];
        return NextResponse.redirect(url);
      }
    }
  }

  return supabaseResponse;
}
