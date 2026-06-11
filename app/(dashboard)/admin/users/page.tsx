import { Header } from "@/components/layout/header";
import { UsersTable } from "@/components/admin/users-table";
import { getAllProfiles } from "@/lib/data/queries";
import { requireRole } from "@/lib/auth/require-role";

export default async function AdminUsersPage() {
  const profile = await requireRole("admin");
  const users = await getAllProfiles();

  return (
    <>
      <Header
        title="Users"
        description="Manage roles, wings, and account status"
      />
      <div className="p-8">
        <UsersTable users={users} currentUserId={profile.id} />
      </div>
    </>
  );
}
