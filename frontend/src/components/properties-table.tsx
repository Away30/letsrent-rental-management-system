import Link from 'next/link';
import type { Property } from '@/lib/types';
import { StatusBadge } from './status-badge';

export function PropertiesTable({ properties }: { properties: Property[] }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Property</th>
            <th className="px-4 py-3">Address</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Current tenant</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {properties.map((property) => {
            const activeLease = property.leases?.[0];
            return (
              <tr key={property.id} className="hover:bg-slate-50">
                <td className="px-4 py-4 font-medium text-slate-900">
                  <Link href={`/properties/${property.id}`} className="hover:text-sky-700">
                    {property.name}
                  </Link>
                </td>
                <td className="px-4 py-4 text-slate-600">
                  {property.addressLine1}, {property.city}, {property.state} {property.postalCode}
                </td>
                <td className="px-4 py-4"><StatusBadge status={property.status} /></td>
                <td className="px-4 py-4 text-slate-600">
                  {activeLease?.tenant ? `${activeLease.tenant.firstName} ${activeLease.tenant.lastName}` : 'Vacant'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
