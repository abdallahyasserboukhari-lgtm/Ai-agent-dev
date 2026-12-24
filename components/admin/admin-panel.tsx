import type { ReactNode } from "react";

type AdminPanelProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
};

export function AdminPanel({ title, description, action, children }: AdminPanelProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-pure-white/10 bg-panel">
      <div className="flex flex-col gap-4 p-6 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold">{title}</h2>
          {description && <p className="text-base text-warm-off-white/70">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
