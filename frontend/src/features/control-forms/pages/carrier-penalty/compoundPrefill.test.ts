import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getCompoundForm, getDriveRestFormByCompoundFormKey, searchForms } from '../../api';
import { loadCompoundPrefill } from './compoundPrefill';

vi.mock('../../api', () => ({
  getCompoundForm: vi.fn(),
  getDriveRestFormByCompoundFormKey: vi.fn(),
  searchForms: vi.fn(),
}));

const place = (v?: string) => (v === '37' ? 'Harju maakond' : (v ?? ''));
const detected = (violationCode: string) => ({
  violationCode,
  severityCode: 'SI',
  isDetected: 'true',
});

describe('loadCompoundPrefill', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(searchForms).mockResolvedValue({
      content: [
        { formKey: 6, formNumber: 'ppa-2026-1', status: 'deleted' },
        { formKey: 7, formNumber: 'ppa-2026-1', status: 'confirmed' },
        { formKey: 8, formNumber: 'ppa-2026-10', status: 'confirmed' },
      ],
    } as never);
    vi.mocked(getCompoundForm).mockResolvedValue({
      formNumber: 'ppa-2026-1',
      controlDate: '2026-02-03',
      vehicleRegNr: '123ABC',
      companyName: 'Näidis OÜ',
      companyRegCode: '10000009',
      companyCountryCode: 'EE',
      companyAddressLine1: 'Tee 1',
      companyCounty: '37',
    } as never);
    vi.mocked(getDriveRestFormByCompoundFormKey).mockImplementation((async (role: string) => ({
      violations5612006: JSON.stringify(
        role === 'driver'
          ? [detected('A1'), { ...detected('A2'), isDetected: 'false' }, { severity: 'MSI', level3Code: '302' }]
          : [detected('A1'), detected('A3')],
      ),
    })) as never);
  });

  it('täidab vedaja andmed ja ühendab juhi ning meeskonnaliikme rikkumised korduseta', async () => {
    const result = await loadCompoundPrefill('PPA-2026-1', place);
    expect(getCompoundForm).toHaveBeenCalledWith(7);
    expect(result?.incomplete).toBe(false);
    expect(result?.values).toMatchObject({
      compoundFormKey: '7',
      companyName: 'Näidis OÜ',
      companyAddress: 'Tee 1, Harju maakond',
      controlDate: '2026-02-03',
      vehicleRegNr: '123ABC',
    });
    expect(result?.values.violations5612006?.map((v) => v.violationCode)).toEqual(['A1', 'A3']);
  });

  it('leiab kaardi ka siis, kui numbri järel on versioon', async () => {
    const result = await loadCompoundPrefill('ppa-2026-1/2', place);
    expect(result?.values.compoundFormKey).toBe('7');
  });

  it('sarnase numbriga kaarti ei võeta', async () => {
    expect(await loadCompoundPrefill('ppa-2026', place)).toBeNull();
    expect(getCompoundForm).not.toHaveBeenCalled();
  });

  it('annab teada, kui alamvormi ei saanud lugeda', async () => {
    vi.mocked(getDriveRestFormByCompoundFormKey).mockRejectedValue(new Error('403'));
    const result = await loadCompoundPrefill('ppa-2026-1', place);
    expect(result?.incomplete).toBe(true);
    expect(result?.values.companyName).toBe('Näidis OÜ');
  });
});
