import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth/get-profile";
import { ROLE_DASHBOARD_PATHS } from "@/lib/constants";
import type { UserRole } from "@/lib/types/database";

export async function requireRole(...roles: UserRole[]) {
  const profile = await getProfile();

  if (!profile) {
    redirect("/login");
  }

  if (!roles.includes(profile.role)) {
    redirect(ROLE_DASHBOARD_PATHS[profile.role]);
  }

  return profile;
}
