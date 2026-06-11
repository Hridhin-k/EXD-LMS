import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth/get-profile";
import { ROLE_DASHBOARD_PATHS } from "@/lib/constants";

export default async function HomePage() {
  const profile = await getProfile();

  if (!profile) {
    redirect("/login");
  }

  redirect(ROLE_DASHBOARD_PATHS[profile.role]);
}
