export type PropertyStatus = 'AVAILABLE' | 'LEASED' | 'INACTIVE';
export type TenantStatus = 'ACTIVE' | 'INACTIVE';
export type LeaseStatus = 'PENDING' | 'ACTIVE' | 'ENDED' | 'CANCELLED';

export interface Tenant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: TenantStatus;
}

export interface Lease {
  id: string;
  propertyId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  status: LeaseStatus;
  tenant?: Tenant;
  property?: Property;
}

export interface Property {
  id: string;
  name: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  status: PropertyStatus;
  leases?: Lease[];
  activeLease?: Lease | null;
  leaseHistory?: Lease[];
}
