import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LeaseForm } from '@/components/lease-form';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

const apiFetchMock = vi.fn();
vi.mock('@/lib/api', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}));

describe('LeaseForm', () => {
  beforeEach(() => {
    apiFetchMock.mockReset();
  });

  it('shows lease conflict message on duplicate active lease', async () => {
    apiFetchMock.mockRejectedValueOnce(new Error('Property already has an active lease'));
    const user = userEvent.setup();

    render(
      <LeaseForm
        properties={[{ id: 'property-1', name: 'Maple Court', addressLine1: '125 Maple', city: 'Brooklyn', state: 'NY', postalCode: '11201', status: 'AVAILABLE' }]}
        tenants={[{ id: 'tenant-1', firstName: 'Jamie', lastName: 'Lee', email: 'jamie@example.com', phone: '555-0101', status: 'ACTIVE' }]}
      />,
    );

    await user.type(screen.getByLabelText(/start date/i), '2026-05-01');
    await user.type(screen.getByLabelText(/end date/i), '2027-04-30');
    await user.type(screen.getByLabelText(/monthly rent/i), '2400');
    await user.click(screen.getByRole('button', { name: /create lease/i }));

    expect(await screen.findByText(/already has an active lease/i)).toBeInTheDocument();
  });
});
