import { LeaveBalanceCards } from "@/components/leaves/leave-balance-cards";
import { LeaveRequestForm } from "@/components/leaves/leave-request-form";
import { LateArrivalForm } from "@/components/late/late-arrival-form";
import type { LeaveBalance } from "@/lib/types/database";

interface PersonalSelfServiceSectionProps {
  balance: LeaveBalance | null;
}

export function PersonalSelfServiceSection({
  balance,
}: PersonalSelfServiceSectionProps) {
  return (
    <>
      {balance && <LeaveBalanceCards balance={balance} />}

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <LeaveRequestForm variant="panel" balance={balance} />
        </div>
        <div className="lg:col-span-4">
          <LateArrivalForm variant="panel" />
        </div>
      </section>
    </>
  );
}
