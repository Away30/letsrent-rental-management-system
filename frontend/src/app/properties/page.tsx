import { PageShell } from '@/components/page-shell';
import { PropertiesTable } from '@/components/properties-table';
import { apiFetch } from '@/lib/api';
import type { Property } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function PropertiesPage() {
  let properties: Property[] = [];
  let error = '';

  try {
    properties = await apiFetch<Property[]>('/properties');
  } catch (fetchError) {
    error = fetchError instanceof Error ? fetchError.message : 'Unable to load properties';
  }

  return (
    <PageShell title="Properties">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Portfolio overview</h2>
            <p className="text-sm text-slate-500">Track unit availability and active tenants at a glance.</p>
          </div>
        </div>
        {error ? <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : <PropertiesTable properties={properties} />}
      </section>
    </PageShell>
  );
}
