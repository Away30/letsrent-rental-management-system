import { PageShell } from '@/components/page-shell';
import { StatusBadge } from '@/components/status-badge';
import { StatusUpdateForm } from '@/components/status-update-form';
import { TenantForm } from '@/components/tenant-form';
import { apiFetch } from '@/lib/api';
import type { Tenant } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function TenantsPage() {
  const tenants = await apiFetch<Tenant[]>('/tenants').catch(() => []);

  return (
    <PageShell title="Tenants">
      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Tenant directory</h2>
              <p className="text-sm text-slate-500">Maintain renter records before assigning a lease.</p>
            </div>
          </div>
          <div className="space-y-3">
            {tenants.length ? tenants.map((tenant) => (
              <div key={tenant.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{tenant.firstName} {tenant.lastName}</p>
                    <p className="text-sm text-slate-500">{tenant.email} · {tenant.phone}</p>
                  </div>
                  <StatusBadge status={tenant.status} />
                </div>
                <div className="mt-4">
                  <StatusUpdateForm entityId={tenant.id} endpoint="/tenants" options={['ACTIVE', 'INACTIVE']} value={tenant.status} />
                </div>
              </div>
            )) : <p className="text-sm text-slate-500">No tenants yet. Create the first tenant using the form.</p>}
          </div>
        </section>
        <TenantForm />
      </div>
    </PageShell>
  );
}
