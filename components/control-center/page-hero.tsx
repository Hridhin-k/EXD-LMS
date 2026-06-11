interface PageHeroProps {
  title: string;
  description: string;
  scopeLabel: string;
}

export function PageHero({ title, description, scopeLabel }: PageHeroProps) {
  return (
    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-2 text-base text-muted">{description}</p>
      </div>
      <div className="w-full md:w-64">
        <p className="mb-2 px-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Active oversight
        </p>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-elevated px-4 py-3 micro-shadow">
          <span className="h-2 w-2 shrink-0 rounded-full bg-accent-container" />
          <span className="text-sm font-semibold text-foreground">
            {scopeLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
