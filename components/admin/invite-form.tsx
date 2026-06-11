"use client";

import { useState, useTransition } from "react";
import { sendInvitation } from "@/lib/actions/invitations";
import { DEPARTMENTS, ROLES } from "@/lib/constants";
import type { CompanyWing, UserRole } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardBody } from "@/components/ui/card";

export function InviteForm() {
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("employee");
  const [department, setDepartment] = useState<CompanyWing>("development");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const needsDepartment = role !== "admin";

  function handleRoleChange(newRole: UserRole) {
    setRole(newRole);
    if (newRole === "admin") {
      setDepartment("development");
    }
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
    <Card
      title="Send Invitation"
      description="Pre-approve an email for Google sign-in"
    >
      <CardBody>
        <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Email Address"
              type="email"
              placeholder="colleague@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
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
              <p className="mt-2 text-sm text-muted">
                Admins are organization-wide (no department).
              </p>
            </div>
          )}
          {error && (
            <p className="sm:col-span-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          {success && (
            <p className="sm:col-span-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              Invitation sent. They can sign in with Google.
            </p>
          )}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Sending…" : "Send Invitation"}
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
