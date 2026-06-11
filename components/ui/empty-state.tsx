interface EmptyStateProps {
  title: string;
  description?: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-200 bg-stone-50/50 px-6 py-12 text-center">
      <p className="text-sm font-medium text-stone-700">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-xs text-stone-500">{description}</p>
      )}
    </div>
  );
}
