import { Header } from "@/components/layout/header";
import { AccountSettings } from "@/components/profile/account-settings";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminProfilePage() {
  const profile = await requireRole("admin");

  return (
    <>
      <Header title="Account Settings" />
      <div className="p-4 lg:p-5">
        <AccountSettings profile={profile} />
      </div>
    </>
  );
}
