export function LeavePolicyReminder() {
  return (
    <div className="rounded-xl border border-border bg-surface-elevated p-5">
      <h4 className="text-sm font-semibold text-foreground">Before you request leave</h4>
      <ul className="mt-3 space-y-2 text-sm text-muted">
        <li>· Short leave (1–2 days): submit at least 48 hours ahead</li>
        <li>· Longer absence: submit at least 2 weeks ahead</li>
        <li>· Your balance only changes after a request is approved</li>
      </ul>
    </div>
  );
}
