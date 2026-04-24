'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { LeaseStatus, PropertyStatus, TenantStatus } from '@/lib/types';
import { apiFetch } from '@/lib/api';

type Status = LeaseStatus | PropertyStatus | TenantStatus;

interface StatusUpdateFormProps {
  entityId: string;
  endpoint: string;
  value: Status;
  options: Status[];
}

export function StatusUpdateForm({ entityId, endpoint, value, options }: StatusUpdateFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>(value);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage('');

    try {
      await apiFetch(`${endpoint}/${entityId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setMessage('Updated');
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Update failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="flex items-center gap-2" onSubmit={handleSubmit}>
      <select
        aria-label="Status"
        className="rounded-full border border-slate-300 bg-white px-3 py-2 text-xs"
        value={status}
        onChange={(event) => setStatus(event.target.value as Status)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <button
        className="rounded-full bg-slate-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
        disabled={isSubmitting}
        type="submit"
      >
        Save
      </button>
      {message ? <span className="text-xs text-slate-500">{message}</span> : null}
    </form>
  );
}
