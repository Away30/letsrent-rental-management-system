import { PageShell } from '@/components/page-shell';
import { StatusBadge } from '@/components/status-badge';
import { StatusUpdateForm } from '@/components/status-update-form';
import { apiFetch } from '@/lib/api';
import type { Property } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const property = await apiFetch<Property>(`/properties/${id}`);

  return (
    <PageShell title={property.name}>
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="space-y-6 rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">Address</p>
              <p className="text-lg font-semibold text-slate-900">
                {property.addressLine1}, {property.city}, {property.state} {property.postalCode}
              </p>
            </div>
            <StatusBadge status={property.status} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Lease history</h2>
            <div className="mt-4 space-y-3">
              {property.leaseHistory?.length ? property.leaseHistory.map((lease) => (
                <div key={lease.id} className="rounded-2xl border border-slate-200 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-slate-900">
                      {lease.tenant ? `${lease.tenant.firstName} ${lease.tenant.lastName}` : 'Unknown tenant'}
                    </p>
                    <StatusBadge status={lease.status} />
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {lease.startDate.slice(0, 10)} to {lease.endDate.slice(0, 10)} · ${lease.monthlyRent}/month
                  </p>
                </div>
              )) : <p className="text-sm text-slate-500">No leases yet.</p>}
            </div>
          </div>
        </section>
        <aside className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Current occupancy</h2>
            {property.activeLease?.tenant ? (
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <p className="font-medium text-slate-900">
                  {property.activeLease.tenant.firstName} {property.activeLease.tenant.lastName}
                </p>
                <p>{property.activeLease.tenant.email}</p>
                <p>${property.activeLease.monthlyRent}/month</p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">This property is currently vacant.</p>
            )}
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Update property status</h2>
            <div className="mt-4">
              <StatusUpdateForm entityId={property.id} endpoint="/properties" options={['AVAILABLE', 'LEASED', 'INACTIVE']} value={property.status} />
            </div>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
