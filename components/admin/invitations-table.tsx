"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { revokeInvitation } from "@/lib/actions/invitations";
import type { Invitation } from "@/lib/types/database";
import { toast } from "@/lib/utils/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { departmentLabel, formatDateTime, roleLabel } from "@/lib/utils/format";

interface InvitationsTableProps {
  invitations: Invitation[];
}

export function InvitationsTable({ invitations }: InvitationsTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  function handleRevoke(id: string, email: string) {
    startTransition(async () => {
      const result = await revokeInvitation(id);
      if (result?.error) {
        toast.error("Could not revoke invitation", result.error);
        return;
      }
      toast.success("Invitation revoked");
      setConfirmingId(null);
      router.refresh();
    });
  }

  return (
    <Card title="All Invitations" tint="accent">
      <CardBody className="p-0">
        {invitations.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No invitations yet" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table w-full text-left text-sm">
              <thead>
                <tr className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Invited</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {invitations.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-6 py-4 font-medium text-foreground">
                      {inv.email}
                    </td>
                    <td className="px-6 py-4 text-muted">
                      {roleLabel(inv.role)}
                    </td>
                    <td className="px-6 py-4 text-muted">
                      {inv.role === "admin" ? "—" : departmentLabel(inv.department_id)}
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
                    <td className="px-6 py-4 text-right">
                      {!inv.accepted_at && (
                        confirmingId === inv.id ? (
                          <div className="inline-flex items-center gap-2 rounded-lg border border-error/20 bg-error-muted/40 p-1">
                            <span className="px-2 text-xs font-medium text-error">
                              Confirm?
                            </span>
                            <Button
                              variant="danger"
                              size="sm"
                              disabled={isPending}
                              onClick={() => handleRevoke(inv.id, inv.email)}
                            >
                              Yes
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={isPending}
                              onClick={() => setConfirmingId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={isPending}
                            onClick={() => setConfirmingId(inv.id)}
                          >
                            Revoke
                          </Button>
                        )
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
