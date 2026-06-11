export function LeavePolicyReminder() {
  return (
    <div className="relative overflow-hidden rounded-xl bg-accent p-5 text-accent-foreground micro-shadow">
      <div className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
      <h4 className="relative text-base font-semibold">Policy Reminder</h4>
      <p className="relative mt-2 text-sm leading-relaxed text-accent-muted">
        Submit leave requests at least 48 hours in advance for short leaves and 2
        weeks for longer absences.
      </p>
    </div>
  );
}
