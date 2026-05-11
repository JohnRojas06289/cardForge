interface StatCardProps {
  label: string;
  value: string;
  detail: string;
}

export function StatCard({ label, value, detail }: StatCardProps) {
  return (
    <div className="surface-panel gold-ring rounded-2xl p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-text-secondary">
        {label}
      </p>
      <p className="mt-3 font-display text-3xl text-text-primary">{value}</p>
      <p className="mt-2 text-sm leading-6 text-text-secondary">{detail}</p>
    </div>
  );
}
