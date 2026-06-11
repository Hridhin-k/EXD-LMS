"use client";

import { useTransition } from "react";
import { revokeInvitation } from "@/lib/actions/invitations";
import type { Invitation } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { departmentLabel, formatDateTime, roleLabel } from "@/lib/utils/format";

interface InvitationsTableProps {
  invitations: Invitation[];
}

export function InvitationsTable({ invitations }: InvitationsTableProps) {
  const [isPending, startTransition] = useTransition();

  function handleRevoke(id: string) {
    startTransition(async () => {
      await revokeInvitation(id);
    });
  }

  return (
    <Card title="All Invitations">
      <CardBody className="p-0">
        {invitations.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No invitations yet" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Invited</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {invitations.map((inv) => (
                  <tr key={inv.id} className="transition-colors hover:bg-surface-muted/50">
                    <td className="px-6 py-4 font-medium text-foreground">
                      {inv.email}
                    </td>
                    <td className="px-6 py-4 text-muted">
                      {roleLabel(inv.role)}
                    </td>
                    <td className="px-6 py-4 text-muted">
                      {inv.role === "admin" ? "—" : departmentLabel(inv.wing)}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {formatDateTime(inv.invited_at)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={inv.accepted_at ? "approved" : "pending"}
                      >
                        {inv.accepted_at ? "Accepted" : "Pending"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      {!inv.accepted_at && (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleRevoke(inv.id)}
                        >
                          Revoke
                        </Button>
                      )}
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
