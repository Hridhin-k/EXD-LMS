interface PageHeroProps {
  title: string;
  description: string;
  scopeLabel: string;
}

export function PageHero({ title, description, scopeLabel }: PageHeroProps) {
  return (
    <div className="animate-panel-reveal flex flex-col justify-between gap-8 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <p className="cinematic-section-title mb-3">Overview</p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl lg:text-[2.75rem] lg:leading-tight">
          {title}
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
          {description}
        </p>
      </div>
      <div className="w-full md:w-72">
        <p className="cinematic-section-title mb-2.5 px-1">Active scope</p>
        <div className="cinematic-panel flex items-center gap-3 rounded-xl px-4 py-3.5">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-container opacity-30" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent-container" />
          </span>
          <span className="text-sm font-semibold text-foreground">
            {scopeLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
