// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ValidPenaltiesCard } from './ValidPenaltiesCard';
import { queryValidPenalties } from '../../../xroad/api';

const perms = new Set<string>();
vi.mock('@tedi-design-system/react/tedi', async () => (await import('../../testSupport/tediMock')).tediMock);
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }));
vi.mock('../../../auth/AuthContext', () => ({ useAuth: () => ({ hasPermission: (p: string) => perms.has(p) }) }));
vi.mock('../../../xroad/api', () => ({ queryValidPenalties: vi.fn() }));

const ee = { firstName: 'Mari', lastName: 'Maasikas', personalCodeEe: '49001010000', birthDate: '', citizenshipCode: 'EE', personalCodeForeign: '' };
const foreign = { firstName: 'Jan', lastName: 'Novak', personalCodeEe: '', birthDate: '1990-01-01', citizenshipCode: 'CZ', personalCodeForeign: 'X1' };

const obligation = {
  objectId: 77,
  statusCode: 9001,
  statusName: 'Jõustunud',
  amount: 1200,
  currencyCode: 9002,
  currencyName: 'EUR',
  paidAmount: 0,
  fulfilled: false,
  cancelled: false,
  released: false,
  enforcementStartDate: '2026-10-28T00:00:00',
  receipts: [],
  subTypeCode: 9005,
  subTypeName: 'Rahatrahv',
  dayRates: 300,
  offenceDate: '2026-09-11T00:00:00',
  enforcementDeadline: '2026-11-12T00:00:00',
  caseNumbers: ['910000000001'],
  decisionDate: '2026-10-05T00:00:00',
  decisions: [{ number: '9100,26,000001/1', typeName: 'Kiirmenetluse otsus' }],
  replaces: [{ subTypeName: 'Arest', durationDays: 2 }],
  probation: true,
  collectionStatusName: 'Sundtäitmisel',
  authorities: ['Testamet Testtalitus'],
  remarks: ['Testmärkus'],
  qualifications: [{ label: 'LS § 217 lg 1' }, { label: 'LS § 249 lg 2' }],
};

const renderCard = (drivers: unknown = [ee], company?: { name?: string; regCode?: string; countryCode?: string }) =>
  render(<ValidPenaltiesCard drivers={drivers} company={company} sourceType="compound_form" sourceRecordId={5} />);

describe('ValidPenaltiesCard', () => {
  beforeEach(() => {
    perms.clear();
    perms.add('control_form.punishment_register');
    vi.mocked(queryValidPenalties).mockReset();
  });
  afterEach(cleanup);

  it('is hidden without the punishment register permission', () => {
    perms.clear();
    const { container } = renderCard();
    expect(container.innerHTML).toBe('');
  });

  it('is hidden when the form has no person', () => {
    const { container } = renderCard([]);
    expect(container.innerHTML).toBe('');
  });

  it('queries by personal code for an Estonian person and shows the penalty row', async () => {
    vi.mocked(queryValidPenalties).mockResolvedValue({ obligations: [obligation], classifiersResolved: true });
    renderCard();
    fireEvent.click(screen.getByText('validPenalties.queryButton'));
    await waitFor(() => expect(screen.getByText(/^Rahatrahv/)).toBeTruthy());
    expect(queryValidPenalties).toHaveBeenCalledWith({
      registryCode: '',
      personalCode: '49001010000',
      firstName: '',
      lastName: '',
      birthDate: '',
      sourceType: 'compound_form',
      sourceRecordId: '5',
    });
    expect(screen.getByText('LS § 217 lg 1')).toBeTruthy();
    expect(screen.getByText('LS § 249 lg 2')).toBeTruthy();
    expect(screen.getByText('Jõustunud')).toBeTruthy();
    expect(screen.getByText(/^Rahatrahv 1\s?200,00\sEUR \(300 validPenalties.dayRates\)$/)).toBeTruthy();
    expect(screen.getByText('910000000001')).toBeTruthy();
    expect(screen.getByText('Testmärkus')).toBeTruthy();
    expect(screen.getByText('Testamet Testtalitus')).toBeTruthy();
    expect(screen.getByText(/12\.11\.2026/)).toBeTruthy();
    expect(screen.getByText(/validPenalties.total: 1\s?200,00\sEUR/)).toBeTruthy();
    expect(screen.getByText('11.09.2026')).toBeTruthy();
    expect(screen.getByText('28.10.2026')).toBeTruthy();
    expect(screen.getByText('validPenalties.fulfilmentMissing')).toBeTruthy();
  });

  it('marks a terminated penalty and leaves it out of the totals', async () => {
    vi.mocked(queryValidPenalties).mockResolvedValue({
      subjects: [{ name: 'TEST ISIK', birthDate: '1962-10-05T00:00:00', sexName: 'Mees' }],
      obligations: [obligation, { ...obligation, objectId: 78, amount: 300, terminated: true }],
      classifiersResolved: true,
    });
    renderCard();
    fireEvent.click(screen.getByText('validPenalties.queryButton'));
    await waitFor(() => expect(screen.getByText('validPenalties.terminated')).toBeTruthy());
    expect(screen.getByText(/validPenalties.count: 1;.*validPenalties.total: 1\s?200,00\sEUR.*terminatedCount: 1/)).toBeTruthy();
    expect(screen.getByText(/^TEST ISIK.*05\.10\.1962$/)).toBeTruthy();
    expect(screen.getAllByText('Kiirmenetluse otsus 9100,26,000001/1')).toHaveLength(2);
    expect(screen.getAllByText(/validPenalties.replaces: Arest 2 validPenalties.days/)).toHaveLength(2);
    expect(screen.getAllByText('validPenalties.probation')).toHaveLength(2);
    expect(screen.getAllByText(/Sundtäitmisel/)).toHaveLength(2);
    expect(screen.getByText('validPenalties.sex: Mees')).toBeTruthy();
  });

  it('queries by name and birth date for a foreign person', async () => {
    vi.mocked(queryValidPenalties).mockResolvedValue({ obligations: [], classifiersResolved: true });
    renderCard([foreign]);
    fireEvent.click(screen.getByText('validPenalties.queryButton'));
    await waitFor(() => expect(screen.getByText('validPenalties.none')).toBeTruthy());
    expect(queryValidPenalties).toHaveBeenCalledWith(
      expect.objectContaining({ personalCode: '', firstName: 'Jan', lastName: 'Novak', birthDate: '1990-01-01' }),
    );
  });

  it('shows paid amount instead of the missing-fulfilment note when the penalty is paid', async () => {
    vi.mocked(queryValidPenalties).mockResolvedValue({
      obligations: [{ ...obligation, paidAmount: 1200, fulfilled: true }],
      classifiersResolved: true,
    });
    renderCard();
    fireEvent.click(screen.getByText('validPenalties.queryButton'));
    await waitFor(() => expect(screen.getByText(/validPenalties.paid/)).toBeTruthy());
    expect(screen.queryByText('validPenalties.fulfilmentMissing')).toBeNull();
  });

  it('falls back to codes and warns when classifiers were unavailable', async () => {
    vi.mocked(queryValidPenalties).mockResolvedValue({
      obligations: [{ ...obligation, statusName: null, currencyName: null, qualifications: [] }],
      classifiersResolved: false,
    });
    renderCard();
    fireEvent.click(screen.getByText('validPenalties.queryButton'));
    await waitFor(() => expect(screen.getByText('9001')).toBeTruthy());
    expect(screen.getByText('validPenalties.classifiersUnavailable')).toBeTruthy();
  });

  it('shows an error alert when the query fails', async () => {
    vi.mocked(queryValidPenalties).mockRejectedValue(new Error('boom'));
    renderCard();
    fireEvent.click(screen.getByText('validPenalties.queryButton'));
    await waitFor(() => expect(screen.getByText('validPenalties.queryFailed')).toBeTruthy());
  });

  it('offers the company as a subject and queries it by registry code', async () => {
    vi.mocked(queryValidPenalties).mockResolvedValue({ obligations: [], classifiersResolved: true });
    renderCard([], { name: 'Näidis Vedu OÜ', regCode: '12345678', countryCode: 'EE' });
    expect(screen.getByRole('option', { name: /Ettevõte|validPenalties.subjectCompany/ })).toBeTruthy();
    fireEvent.click(screen.getByText('validPenalties.queryButton'));
    await waitFor(() => expect(queryValidPenalties).toHaveBeenCalled());
    expect(queryValidPenalties).toHaveBeenCalledWith(
      expect.objectContaining({ registryCode: '12345678', personalCode: '', firstName: '', birthDate: '' }),
    );
  });

  it('does not offer a foreign company', () => {
    const { container } = renderCard([], { name: 'Foo', regCode: '99999999', countryCode: 'FI' });
    expect(container.innerHTML).toBe('');
  });

  it('skips a person without personal code or birth date', () => {
    const { container } = renderCard([{ ...foreign, birthDate: '' }]);
    expect(container.innerHTML).toBe('');
  });

  it('requires choosing a person when there are several', () => {
    renderCard([ee, foreign]);
    expect((screen.getByText('validPenalties.queryButton') as HTMLButtonElement).disabled).toBe(true);
  });
});
