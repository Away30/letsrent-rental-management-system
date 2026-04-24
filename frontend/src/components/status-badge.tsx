import type { LeaseStatus, PropertyStatus, TenantStatus } from '@/lib/types';

type Status = LeaseStatus | PropertyStatus | TenantStatus;

const statusClasses: Record<Status, string> = {
  AVAILABLE: 'bg-emerald-100 text-emerald-800',
  LEASED: 'bg-sky-100 text-sky-800',
  INACTIVE: 'bg-slate-200 text-slate-700',
  ACTIVE: 'bg-emerald-100 text-emerald-800',
  PENDING: 'bg-amber-100 text-amber-800',
  ENDED: 'bg-rose-100 text-rose-800',
  CANCELLED: 'bg-slate-200 text-slate-700',
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[status]}`}>
      {status}
    </span>
  );
}
