type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-24 text-center">
      <p className="text-lg font-medium">{title}</p>
      <p className="text-base text-warm-off-white/70">{description}</p>
    </div>
  );
}
