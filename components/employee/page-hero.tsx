interface EmployeePageHeroProps {
  firstName: string;
  department: string;
}

export function EmployeePageHero({ firstName, department }: EmployeePageHeroProps) {
  return (
    <div className="animate-panel-reveal flex flex-col justify-between gap-8 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <p className="cinematic-section-title mb-3">Your workspace</p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl lg:text-[2.75rem] lg:leading-tight">
          Welcome back, {firstName}.
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
          Your leave balances, recent requests, and attendance at a glance.
        </p>
      </div>
      <div className="w-full md:w-72">
        <p className="cinematic-section-title mb-2.5 px-1">Department</p>
        <div className="cinematic-panel flex items-center gap-3 rounded-xl px-4 py-3.5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-tertiary" />
          <span className="text-sm font-semibold text-foreground">{department}</span>
        </div>
      </div>
    </div>
  );
}
