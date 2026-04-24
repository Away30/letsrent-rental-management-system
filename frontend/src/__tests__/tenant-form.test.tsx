import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TenantForm } from '@/components/tenant-form';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

const apiFetchMock = vi.fn();
vi.mock('@/lib/api', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}));

describe('TenantForm', () => {
  beforeEach(() => {
    apiFetchMock.mockReset();
  });

  it('submits tenant form values', async () => {
    apiFetchMock.mockResolvedValueOnce({ id: 'tenant-1' });
    const onSuccess = vi.fn();
    const user = userEvent.setup();

    render(<TenantForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText(/first name/i), 'Morgan');
    await user.type(screen.getByLabelText(/last name/i), 'Yu');
    await user.type(screen.getByLabelText(/email/i), 'morgan@example.com');
    await user.type(screen.getByLabelText(/phone/i), '555-0300');
    await user.click(screen.getByRole('button', { name: /create tenant/i }));

    expect(apiFetchMock).toHaveBeenCalledWith(
      '/tenants',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(onSuccess).toHaveBeenCalled();
  });
});
