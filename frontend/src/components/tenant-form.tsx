'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';

interface TenantFormProps {
  onSuccess?: () => void;
}

export function TenantForm({ onSuccess }: TenantFormProps) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    setError('');
    setIsSubmitting(true);

    try {
      await apiFetch('/tenants', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      form.reset();
      onSuccess?.();
      router.refresh();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Unable to create tenant');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="space-y-4 rounded-3xl bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Create tenant</h2>
        <p className="text-sm text-slate-500">Capture a renter before assigning them to a lease.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          First name
          <input aria-label="First name" className="mt-1 w-full rounded-2xl border border-slate-300 px-4 py-2" name="firstName" required />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Last name
          <input aria-label="Last name" className="mt-1 w-full rounded-2xl border border-slate-300 px-4 py-2" name="lastName" required />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Email
          <input aria-label="Email" className="mt-1 w-full rounded-2xl border border-slate-300 px-4 py-2" name="email" type="email" required />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Phone
          <input aria-label="Phone" className="mt-1 w-full rounded-2xl border border-slate-300 px-4 py-2" name="phone" required />
        </label>
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <button className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60" disabled={isSubmitting} type="submit">
        {isSubmitting ? 'Creating...' : 'Create tenant'}
      </button>
    </form>
  );
}
