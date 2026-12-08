// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PersonPenaltiesPage } from './PersonPenaltiesPage';
import { queryValidPenalties } from '../../../xroad/api';

const perms = new Set<string>();
vi.mock('@tedi-design-system/react/tedi', async () => (await import('../../../control-forms/testSupport/tediMock')).tediMock);
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }));
vi.mock('../../../auth/AuthContext', () => ({ useAuth: () => ({ hasPermission: (p: string) => perms.has(p) }) }));
vi.mock('../../../xroad/api', () => ({ queryValidPenalties: vi.fn() }));
vi.mock('../../../control-forms/components/shared/MaskedDateField', () => ({
  MaskedDateField: ({ id, onSelect }: { id: string; onSelect: (v: Date) => void }) => (
    <input id={id} aria-label="birthDate" onChange={(e) => onSelect(new Date(e.target.value))} />
  ),
}));

const sel = (id: string) => document.getElementById(id) as HTMLSelectElement;

describe('PersonPenaltiesPage', () => {
  beforeEach(() => {
    perms.clear();
    perms.add('control_form.punishment_register');
    perms.add('xtee.query');
    vi.mocked(queryValidPenalties).mockReset();
    vi.mocked(queryValidPenalties).mockResolvedValue({ obligations: [], classifiersResolved: true });
  });
  afterEach(cleanup);

  it('is forbidden without both permissions', () => {
    perms.delete('xtee.query');
    render(<PersonPenaltiesPage />);
    expect(screen.getByText('common.forbidden')).toBeTruthy();
  });

  it('keeps the query button disabled until an Estonian personal code is complete', () => {
    render(<PersonPenaltiesPage />);
    const button = screen.getByText('validPenalties.queryButton') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.change(document.getElementById('personPenaltiesPersonalCode') as HTMLInputElement, { target: { value: '49001010000' } });
    expect(button.disabled).toBe(false);
  });

  it('queries a natural person by personal code', async () => {
    render(<PersonPenaltiesPage />);
    fireEvent.change(document.getElementById('personPenaltiesPersonalCode') as HTMLInputElement, { target: { value: '49001010000' } });
    fireEvent.click(screen.getByText('validPenalties.queryButton'));
    await waitFor(() => expect(screen.getByText('validPenalties.none')).toBeTruthy());
    expect(queryValidPenalties).toHaveBeenCalledWith({
      registryCode: '',
      personalCode: '49001010000',
      firstName: '',
      lastName: '',
      birthDate: '',
      sourceType: 'person_penalties',
      sourceRecordId: '',
    });
  });

  it('queries a legal person by registry code', async () => {
    render(<PersonPenaltiesPage />);
    fireEvent.change(sel('personPenaltiesKind'), { target: { value: 'legal' } });
    fireEvent.change(document.getElementById('personPenaltiesRegistryCode') as HTMLInputElement, { target: { value: '12345678' } });
    fireEvent.click(screen.getByText('validPenalties.queryButton'));
    await waitFor(() => expect(queryValidPenalties).toHaveBeenCalled());
    expect(queryValidPenalties).toHaveBeenCalledWith(
      expect.objectContaining({ registryCode: '12345678', personalCode: '', firstName: '', lastName: '', birthDate: '' }),
    );
  });

  it('queries a foreign person by name and birth date', async () => {
    render(<PersonPenaltiesPage />);
    fireEvent.change(sel('personPenaltiesNaturalKind'), { target: { value: 'foreign' } });
    fireEvent.change(document.getElementById('personPenaltiesFirstName') as HTMLInputElement, { target: { value: 'Jan' } });
    fireEvent.change(document.getElementById('personPenaltiesLastName') as HTMLInputElement, { target: { value: 'Novak' } });
    fireEvent.change(document.getElementById('personPenaltiesBirthDate') as HTMLInputElement, { target: { value: '1990-01-01' } });
    fireEvent.click(screen.getByText('validPenalties.queryButton'));
    await waitFor(() => expect(queryValidPenalties).toHaveBeenCalled());
    expect(queryValidPenalties).toHaveBeenCalledWith(
      expect.objectContaining({ registryCode: '', personalCode: '', firstName: 'Jan', lastName: 'Novak', birthDate: '1990-01-01' }),
    );
  });

  it('shows an error alert when the query fails', async () => {
    vi.mocked(queryValidPenalties).mockRejectedValue(new Error('x'));
    render(<PersonPenaltiesPage />);
    fireEvent.change(document.getElementById('personPenaltiesPersonalCode') as HTMLInputElement, { target: { value: '49001010000' } });
    fireEvent.click(screen.getByText('validPenalties.queryButton'));
    await waitFor(() => expect(screen.getByText('validPenalties.queryFailed')).toBeTruthy());
  });
});
