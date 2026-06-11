import { Header } from "@/components/layout/header";
import { ProfileForm } from "@/components/profile/profile-form";
import { requireRole } from "@/lib/auth/require-role";

export default async function EmployeeProfilePage() {
  const profile = await requireRole("employee", "intern");

  return (
    <>
      <Header
        title="Profile"
        description="Manage your personal information"
      />
      <div className="p-8">
        <ProfileForm profile={profile} />
      </div>
    </>
  );
}
