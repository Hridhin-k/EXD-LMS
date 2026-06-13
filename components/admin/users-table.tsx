"use client";

import { useTransition } from "react";
import { updateUser } from "@/lib/actions/users";
import { DEPARTMENTS, ROLES } from "@/lib/constants";
import type { Department, Profile, ProfileStatus, UserRole } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { departmentLabel, roleLabel } from "@/lib/utils/format";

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

  function handleDepartment(userId: string, departmentId: Department) {
    startTransition(async () => {
      await updateUser({ userId, departmentId });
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
                <tr className="border-b border-border-subtle text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {users.map((user) => (
                  <tr key={user.id} className="transition-colors hover:bg-surface-muted/50">
                    <td className="px-6 py-4 font-medium text-foreground">
                      {user.full_name}
                      {user.id === currentUserId && (
                        <Badge className="ml-2">You</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 text-muted">{user.email}</td>
                    <td className="px-6 py-4">
                      {user.id === currentUserId ? (
                        <span className="text-muted">{roleLabel(user.role)}</span>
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
                        <span className="text-muted-foreground">—</span>
                      ) : user.id === currentUserId ? (
                        <span className="text-muted">
                          {departmentLabel(user.department_id)}
                        </span>
                      ) : (
                        <Select
                          value={user.department_id ?? "explaineddigital"}
                          options={DEPARTMENTS}
                          onChange={(v: Department) =>
                            handleDepartment(user.id, v)
                          }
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
