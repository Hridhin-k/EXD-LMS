"use client";

import { useState, useTransition } from "react";
import { Building2, Lock, Phone, User } from "lucide-react";
import { updateProfile } from "@/lib/actions/profile";
import type { Profile } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/ui/user-avatar";
import { ThemeToggle } from "@/components/profile/theme-toggle";
import { departmentLabel, roleLabel } from "@/lib/utils/format";

const MAX_CONTACT_DIGITS = 10;

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function ReadOnlyField({
  label,
  icon: Icon,
  value,
}: {
  label: string;
  icon: typeof Lock;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-3 py-2 text-sm text-muted">
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{value}</span>
      </div>
    </div>
  );
}

interface AccountSettingsProps {
  profile: Profile;
}

export function AccountSettings({ profile }: AccountSettingsProps) {
  const [fullName, setFullName] = useState(profile.full_name);
  const [mobileNumber, setMobileNumber] = useState(profile.mobile_number ?? "");
  const [address, setAddress] = useState(profile.address ?? "");
  const [emergencyContactName, setEmergencyContactName] = useState(
    profile.emergency_contact_name ?? ""
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    profile.emergency_contact_phone ?? ""
  );
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function contactNumberValue(value: string) {
    return value.replace(/\D/g, "").slice(0, MAX_CONTACT_DIGITS);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await updateProfile({
        fullName,
        mobileNumber,
        address,
        emergencyContactName,
        emergencyContactPhone,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      setSuccess(true);
    });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
      <form onSubmit={handleSubmit} className="space-y-4">
        <section className="overflow-hidden rounded-xl border border-border bg-surface-elevated micro-shadow">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-accent-container" />
              <h2 className="text-sm font-semibold text-foreground">
                Personal Information
              </h2>
            </div>
            <span className="rounded-full bg-accent-muted px-2.5 py-0.5 text-xs font-bold text-accent">
              {roleLabel(profile.role)}
            </span>
          </div>

          <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-3">
              <UserAvatar
                name={profile.full_name}
                avatarUrl={profile.avatar_url}
                size="lg"
                className="ring-4 ring-surface-muted"
              />
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-foreground">
                  {profile.full_name}
                </p>
                <p className="truncate text-sm text-muted">{profile.email}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Photo synced from your Google account
                </p>
              </div>
            </div>

            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              minLength={2}
            />
            <Input
              label="Mobile Number"
              type="tel"
              placeholder="10 digit mobile number"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(contactNumberValue(e.target.value))}
              maxLength={MAX_CONTACT_DIGITS}
              inputMode="numeric"
              pattern="[0-9]{0,10}"
            />
            <ReadOnlyField
              label="Email Address"
              icon={Lock}
              value={profile.email}
            />
            <ReadOnlyField
              label="Department"
              icon={Building2}
              value={departmentLabel(profile.department_id)}
            />
            <ReadOnlyField
              label="Account Status"
              icon={User}
              value={profile.status}
            />
            <div className="sm:col-span-2 lg:col-span-3">
              <Textarea
                label="Address"
                placeholder="Street, city, state, postal code"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={2}
              />
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-border bg-surface-elevated micro-shadow">
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <Phone className="h-4 w-4 text-accent-container" />
            <h2 className="text-sm font-semibold text-foreground">
              Emergency Contact
            </h2>
          </div>
          <div className="grid gap-4 p-4 sm:grid-cols-2">
            <Input
              label="Contact Name"
              placeholder="Full name"
              value={emergencyContactName}
              onChange={(e) => setEmergencyContactName(e.target.value)}
            />
            <Input
              label="Contact Phone"
              type="tel"
              placeholder="10 digit contact number"
              value={emergencyContactPhone}
              onChange={(e) =>
                setEmergencyContactPhone(contactNumberValue(e.target.value))
              }
              maxLength={MAX_CONTACT_DIGITS}
              inputMode="numeric"
              pattern="[0-9]{0,10}"
            />
          </div>
        </section>

        {error && (
          <p className="rounded-lg bg-error-muted px-4 py-2.5 text-sm text-error">
            {error}
          </p>
        )}
        {success && (
          <p className="rounded-lg bg-success-muted px-4 py-2.5 text-sm text-success">
            Profile updated successfully.
          </p>
        )}

        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Save Changes"}
        </Button>
      </form>

      <aside className="space-y-4">
        <ThemeToggle />

        <section className="rounded-xl border border-border bg-surface-elevated p-4 micro-shadow">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-muted">
              <GoogleIcon />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground">
                Google Account
              </h3>
              <p className="text-xs text-muted">Connected for sign-in</p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Sign-in is managed through Google OAuth. Contact an admin to change
            access or role.
          </p>
        </section>

        <section className="rounded-xl border border-border bg-surface-muted/50 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Quick Reference
          </h3>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Role</dt>
              <dd className="font-medium text-foreground">
                {roleLabel(profile.role)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Department</dt>
              <dd className="font-medium text-foreground">
                {departmentLabel(profile.department_id)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Status</dt>
              <dd className="font-medium capitalize text-foreground">
                {profile.status}
              </dd>
            </div>
          </dl>
        </section>
      </aside>
    </div>
  );
}
