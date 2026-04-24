'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import type { Property, Tenant } from '@/lib/types';

interface LeaseFormProps {
  properties: Property[];
  tenants: Tenant[];
}

export function LeaseForm({ properties, tenants }: LeaseFormProps) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      ...Object.fromEntries(formData.entries()),
      monthlyRent: Number(formData.get('monthlyRent')),
    };

    setError('');
    setIsSubmitting(true);

    try {
      await apiFetch('/leases', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      form.reset();
      router.refresh();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Unable to create lease');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-4 rounded-3xl bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Create lease</h2>
        <p className="text-sm text-slate-500">Assign an existing tenant to an available property.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Property
          <select aria-label="Property" className="mt-1 w-full rounded-2xl border border-slate-300 px-4 py-2" defaultValue={properties[0]?.id} name="propertyId" required>
            {properties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.name} ({property.status})
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Tenant
          <select aria-label="Tenant" className="mt-1 w-full rounded-2xl border border-slate-300 px-4 py-2" defaultValue={tenants[0]?.id} name="tenantId" required>
            {tenants.map((tenant) => (
              <option key={tenant.id} value={tenant.id}>
                {tenant.firstName} {tenant.lastName}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Start date
          <input aria-label="Start date" className="mt-1 w-full rounded-2xl border border-slate-300 px-4 py-2" name="startDate" type="date" required />
        </label>
        <label className="text-sm font-medium text-slate-700">
          End date
          <input aria-label="End date" className="mt-1 w-full rounded-2xl border border-slate-300 px-4 py-2" name="endDate" type="date" required />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Monthly rent
          <input aria-label="Monthly rent" className="mt-1 w-full rounded-2xl border border-slate-300 px-4 py-2" min="1" name="monthlyRent" type="number" required />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Initial status
          <select aria-label="Initial status" className="mt-1 w-full rounded-2xl border border-slate-300 px-4 py-2" defaultValue="ACTIVE" name="status" required>
            <option value="PENDING">PENDING</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="ENDED">ENDED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </label>
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <button className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60" disabled={isSubmitting || properties.length === 0 || tenants.length === 0} type="submit">
        {isSubmitting ? 'Creating...' : 'Create lease'}
      </button>
    </form>
  );
}
