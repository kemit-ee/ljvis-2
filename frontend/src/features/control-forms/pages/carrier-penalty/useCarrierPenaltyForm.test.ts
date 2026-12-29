// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  confirmCarrierPenaltyForm,
  publishCarrierPenaltyForm,
  saveCarrierPenaltyForm,
  saveProceedingOutcome,
} from '../../api';
import type { CarrierPenaltyForm } from '../../types';
import { loadCompoundPrefill } from './compoundPrefill';
import { toFormValues, toViolations } from './carrierPenaltyValues';
import { useCarrierPenaltyForm } from './useCarrierPenaltyForm';

vi.mock('react-i18next', () => {
  const t = (key: string) => key;
  return { useTranslation: () => ({ t }), initReactI18next: { type: '3rdParty', init: vi.fn() } };
});
vi.mock('../../api', async (original) => ({
  ...(await original<object>()),
  saveCarrierPenaltyForm: vi.fn(),
  confirmCarrierPenaltyForm: vi.fn(),
  publishCarrierPenaltyForm: vi.fn(),
  saveProceedingOutcome: vi.fn(),
}));
vi.mock('./compoundPrefill', () => ({ loadCompoundPrefill: vi.fn() }));
vi.mock('@/features/classifiers', async (original) => ({
  ...(await original<object>()),
  useClassifiers: () => ({ values: [] }),
}));

const violation = { violationCode: 'A1', severityCode: 'SI', isDetected: 'true' };
const form = {
  id: '5',
  formNumber: 'vk-2026-00001',
  status: 'saved',
  subjectType: 'transport_manager',
  punishedPersonIdCode: '38001010001',
  punishedPersonFirstName: 'Mari',
  punishedPersonLastName: 'Maasikas',
  punishedPersonBirthDate: '1980-01-01',
  companyName: 'Näidis OÜ',
  companyRegCode: '10000009',
  controlDate: '2026-01-04',
  violationStartDate: '2026-01-01',
  violations5612006: [violation],
} as unknown as CarrierPenaltyForm;

const setup = (initial?: CarrierPenaltyForm) => {
  const saved = vi.fn();
  const confirmed = vi.fn();
  const published = vi.fn();
  const hook = renderHook(() => useCarrierPenaltyForm(initial, saved, confirmed, published));
  return { ...hook, saved, confirmed, published };
};

describe('useCarrierPenaltyForm', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(saveCarrierPenaltyForm).mockResolvedValue([{ id: 5 }] as never);
  });

  it('salvestab ja annab uue võtme edasi', async () => {
    const { result, saved } = setup(form);
    await act(async () => void (await result.current.save()));
    expect(saveCarrierPenaltyForm).toHaveBeenCalledWith(
      expect.objectContaining({ id: '5', punishedPersonIdCode: '38001010001' }),
    );
    expect(saved).toHaveBeenCalledWith('5');
  });

  it('juriidilise isiku vormiga ei saadeta füüsilise isiku andmeid', async () => {
    const { result } = setup({ ...form, subjectType: 'legal_person' } as CarrierPenaltyForm);
    await act(async () => void (await result.current.save()));
    expect(saveCarrierPenaltyForm).toHaveBeenCalledWith(
      expect.objectContaining({
        punishedPersonIdCode: '',
        punishedPersonFirstName: '',
        punishedPersonLastName: '',
        punishedPersonBirthDate: '',
      }),
    );
  });

  it('ilma isikukoodi ja sünniajata füüsilist isikut ei salvestata', async () => {
    const { result } = setup({
      ...form,
      punishedPersonIdCode: '',
      punishedPersonBirthDate: '',
    } as CarrierPenaltyForm);
    await act(async () => void (await result.current.save()));
    expect(saveCarrierPenaltyForm).not.toHaveBeenCalled();
  });

  it('ilma rikkumiseta ei saa kinnitada', async () => {
    const { result, confirmed } = setup({ ...form, violations5612006: [] } as CarrierPenaltyForm);
    await act(async () => void (await result.current.triggerConfirm()));
    expect(confirmCarrierPenaltyForm).not.toHaveBeenCalled();
    expect(confirmed).not.toHaveBeenCalled();
    expect(result.current.formError).toMatch('violation_required');
  });

  it('menetlusega vormil salvestatakse enne avalikustamist otsus', async () => {
    const { result, published } = setup({
      ...form,
      status: 'confirmed',
      proceedingType: 'YLD',
      proceedingReferenceNumber: 'V-1',
      enforcementDecision: 'Trahv',
    } as CarrierPenaltyForm);
    await act(async () => void (await result.current.triggerPublish()));
    expect(saveProceedingOutcome).toHaveBeenCalledWith('carrier_penalty', '5', 'Trahv', '');
    expect(publishCarrierPenaltyForm).toHaveBeenCalledWith('5');
    expect(published).toHaveBeenCalled();
  });

  it('menetluseta vorm avalikustatakse otsust küsimata', async () => {
    const { result } = setup({ ...form, status: 'confirmed' } as CarrierPenaltyForm);
    await act(async () => void (await result.current.triggerPublish()));
    expect(saveProceedingOutcome).not.toHaveBeenCalled();
    expect(publishCarrierPenaltyForm).toHaveBeenCalledWith('5');
  });

  it('eeltäide ei kustuta sisestatud välju tühja väärtusega', async () => {
    vi.mocked(loadCompoundPrefill).mockResolvedValue({
      incomplete: false,
      values: { companyName: 'Teine OÜ', vehicleRegNr: '', violations1652014: [] },
    });
    const { result } = setup({
      ...form,
      vehicleRegNr: '999XYZ',
      compoundFormNumber: 'ppa-2026-1',
    } as CarrierPenaltyForm);
    await act(async () => void (await result.current.prefillFromCompound()));
    expect(result.current.prefillStatus).toBe('loaded');
    expect(result.current.formik.values).toMatchObject({
      companyName: 'Teine OÜ',
      vehicleRegNr: '999XYZ',
    });
  });

  it('puuduv kontrollkaart annab teate', async () => {
    vi.mocked(loadCompoundPrefill).mockResolvedValue(null);
    const { result } = setup({ ...form, compoundFormNumber: 'x' } as CarrierPenaltyForm);
    await act(async () => void (await result.current.prefillFromCompound()));
    expect(result.current.prefillStatus).toBe('notFound');
  });
});

describe('carrierPenaltyValues', () => {
  it('loeb rikkumised massiivist ja tekstist ning talub vigast teksti', () => {
    expect(toViolations([violation])).toHaveLength(1);
    expect(toViolations(JSON.stringify([violation]))).toHaveLength(1);
    expect(toViolations('{katki')).toEqual([]);
    expect(toViolations('{}')).toEqual([]);
    expect(toViolations(null)).toEqual([]);
  });

  it('uue vormi vaikimisi karistatav on vedaja', () => {
    expect(toFormValues(null).subjectType).toBe('legal_person');
  });
});
