"use client";

import { useTransition } from "react";
import { updateUser } from "@/lib/actions/users";
import { ROLES, WINGS } from "@/lib/constants";
import type { CompanyWing, Profile, ProfileStatus, UserRole } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { roleLabel } from "@/lib/utils/format";

const STATUSES = [
  { value: "active" as const, label: "Active" },
  { value: "inactive" as const, label: "Inactive" },
  { value: "suspended" as const, label: "Suspended" },
];

interface UsersTableProps {
  users: Profile[];
  currentUserId: string;
}

export function UsersTable({ users, currentUserId }: UsersTableProps) {
  const [isPending, startTransition] = useTransition();

  function handleRole(userId: string, role: UserRole) {
    startTransition(async () => {
      await updateUser({ userId, role });
    });
  }

  function handleWing(userId: string, wing: CompanyWing) {
    startTransition(async () => {
      await updateUser({ userId, wing });
    });
  }

  function handleStatus(userId: string, status: ProfileStatus) {
    startTransition(async () => {
      await updateUser({ userId, status });
    });
  }

  return (
    <Card title="Team Members">
      <CardBody className="p-0">
        {users.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No users yet" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-xs font-medium uppercase tracking-wide text-stone-400">
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-stone-50/80">
                    <td className="px-6 py-4 font-medium text-stone-900">
                      {user.full_name}
                      {user.id === currentUserId && (
                        <Badge className="ml-2">You</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-stone-600">{user.email}</td>
                    <td className="px-6 py-4">
                      {user.id === currentUserId ? (
                        <span className="text-stone-600">
                          {roleLabel(user.role)}
                        </span>
                      ) : (
                        <Select
                          value={user.role}
                          options={ROLES}
                          onChange={(v: UserRole) => handleRole(user.id, v)}
                          disabled={isPending}
                        />
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {user.role === "admin" ? (
                        <span className="text-stone-400">—</span>
                      ) : (
                        <Select
                          value={user.wing ?? "development"}
                          options={WINGS}
                          onChange={(v: CompanyWing) => handleWing(user.id, v)}
                          disabled={isPending}
                        />
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Select
                        value={user.status}
                        options={STATUSES}
                        onChange={(v: ProfileStatus) =>
                          handleStatus(user.id, v)
                        }
                        disabled={isPending || user.id === currentUserId}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
