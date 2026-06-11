"use client";

import { useState, useTransition } from "react";
import { Send, Shield } from "lucide-react";
import { sendInvitation } from "@/lib/actions/invitations";
import { DEPARTMENTS, ROLES } from "@/lib/constants";
import type { CompanyWing, UserRole } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function InvitePanel() {
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("employee");
  const [department, setDepartment] = useState<CompanyWing>("development");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const needsDepartment = role !== "admin";

  function handleRoleChange(newRole: UserRole) {
    setRole(newRole);
    if (newRole === "admin") setDepartment("development");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await sendInvitation({
        email,
        role,
        wing: needsDepartment ? department : null,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      setSuccess(true);
      setEmail("");
      setRole("employee");
      setDepartment("development");
    });
  }

  return (
    <div className="rounded-xl border border-border bg-surface-elevated p-6 micro-shadow">
      <div className="mb-5 flex items-center gap-2">
        <Shield className="h-5 w-5 text-accent-container" />
        <h2 className="text-base font-semibold text-foreground">
          Invite Personnel
        </h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          placeholder="colleague@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Role"
            value={role}
            options={ROLES}
            onChange={handleRoleChange}
          />
          {needsDepartment ? (
            <Select
              label="Department"
              value={department}
              options={DEPARTMENTS}
              onChange={setDepartment}
            />
          ) : (
            <div className="flex flex-col justify-end">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Department
              </p>
              <p className="mt-2 text-sm text-muted-foreground">Org-wide</p>
            </div>
          )}
        </div>
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        {success && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            Invitation sent successfully.
          </p>
        )}
        <Button type="submit" className="w-full" disabled={isPending}>
          <Send className="h-4 w-4" />
          {isPending ? "Sending…" : "Send Invitation"}
        </Button>
      </form>
    </div>
  );
}
