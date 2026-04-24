import { LeaseForm } from '@/components/lease-form';
import { PageShell } from '@/components/page-shell';
import { StatusBadge } from '@/components/status-badge';
import { StatusUpdateForm } from '@/components/status-update-form';
import { apiFetch } from '@/lib/api';
import type { Lease, Property, Tenant } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function LeasesPage() {
  const [leases, properties, tenants] = await Promise.all([
    apiFetch<Lease[]>('/leases').catch(() => []),
    apiFetch<Property[]>('/properties').catch(() => []),
    apiFetch<Tenant[]>('/tenants').catch(() => []),
  ]);

  return (
    <PageShell title="Leases">
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.9fr]">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Lease tracker</h2>
            <p className="text-sm text-slate-500">Activate, end, or cancel leases while keeping property status in sync.</p>
          </div>
          <div className="space-y-3">
            {leases.length ? leases.map((lease) => (
              <div key={lease.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">
                      {lease.property?.name ?? lease.propertyId} · {lease.tenant ? `${lease.tenant.firstName} ${lease.tenant.lastName}` : lease.tenantId}
                    </p>
                    <p className="text-sm text-slate-500">
                      {lease.startDate.slice(0, 10)} to {lease.endDate.slice(0, 10)} · ${lease.monthlyRent}/month
                    </p>
                  </div>
                  <StatusBadge status={lease.status} />
                </div>
                <div className="mt-4">
                  <StatusUpdateForm entityId={lease.id} endpoint="/leases" options={['PENDING', 'ACTIVE', 'ENDED', 'CANCELLED']} value={lease.status} />
                </div>
              </div>
            )) : <p className="text-sm text-slate-500">No leases yet. Create the first lease after adding a tenant.</p>}
          </div>
        </section>
        <LeaseForm properties={properties.filter((property) => property.status !== 'INACTIVE')} tenants={tenants.filter((tenant) => tenant.status === 'ACTIVE')} />
      </div>
    </PageShell>
  );
}
