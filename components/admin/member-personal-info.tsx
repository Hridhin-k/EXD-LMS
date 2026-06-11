"use client";

import { MapPin, Phone, User, UserRound } from "lucide-react";
import type { Profile } from "@/lib/types/database";
import { cn } from "@/lib/utils/cn";

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Phone;
  label: string;
  value: string | null | undefined;
}) {
  const display = value?.trim() || "Not provided";

  return (
    <div className="flex gap-3 rounded-lg border border-border-subtle bg-surface-muted/50 px-3 py-2.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-accent-container">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p
          className={cn(
            "mt-0.5 text-sm leading-snug",
            value?.trim() ? "text-foreground" : "italic text-muted"
          )}
        >
          {display}
        </p>
      </div>
    </div>
  );
}

interface MemberPersonalInfoProps {
  user: Profile;
}

export function MemberPersonalInfo({ user }: MemberPersonalInfoProps) {
  return (
    <section className="flex h-full flex-col rounded-xl border border-border bg-surface-elevated p-4 micro-shadow">
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-muted text-accent-container">
          <User className="h-4 w-4" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">
          Personal information
        </h3>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <InfoRow
          icon={Phone}
          label="Mobile number"
          value={user.mobile_number}
        />
        <InfoRow icon={MapPin} label="Address" value={user.address} />
        <InfoRow
          icon={UserRound}
          label="Emergency contact"
          value={user.emergency_contact_name}
        />
        <InfoRow
          icon={Phone}
          label="Emergency phone"
          value={user.emergency_contact_phone}
        />
      </div>
    </section>
  );
}
