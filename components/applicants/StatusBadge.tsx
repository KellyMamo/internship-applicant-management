interface StatusBadgeProps {
  status: string;
}

const statusClasses: Record<string, string> = {
  pending:
    "border-amber-500/30 bg-amber-500/10 text-amber-300",
  reviewing:
    "border-blue-500/30 bg-blue-500/10 text-blue-300",
  shortlisted:
    "border-purple-500/30 bg-purple-500/10 text-purple-300",
  interview:
    "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  accepted:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  rejected:
    "border-red-500/30 bg-red-500/10 text-red-300",
};

export default function StatusBadge({
  status,
}: StatusBadgeProps) {
  const normalizedStatus = status.toLowerCase();

  const badgeClass =
    statusClasses[normalizedStatus] ??
    "border-slate-600 bg-slate-800 text-slate-300";

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium capitalize ${badgeClass}`}
    >
      {status}
    </span>
  );
}