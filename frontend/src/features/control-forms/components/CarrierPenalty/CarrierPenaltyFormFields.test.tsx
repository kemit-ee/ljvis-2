// @vitest-environment jsdom
import { StrictMode, useEffect } from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { CarrierPenaltyForm } from '../../types';
import {
  useCarrierPenaltyForm,
  type CarrierPenaltyFormState,
} from '../../pages/carrier-penalty/useCarrierPenaltyForm';
import { CarrierPenaltyFormFields } from './CarrierPenaltyFormFields';

const classifiers = vi.hoisted(() => {
  const row = (classifierValueKey: number, code: string, parentKey: number | null, description = '') => ({
    classifierCode: 'DRIVING_VIOLATION',
    classifierValueKey,
    code,
    name: code,
    parentKey,
    description,
  });
  return {
    values: [
      row(1, 'ROOMA_I', null, '593/2008'),
      row(2, 'ROOMA_I_01', 1),
      row(3, 'VSI874', 2, 'VSI'),
    ],
    getByCode: () => [],
  };
});
vi.mock('react-i18next', () => {
  const t = (key: string) => key;
  return { useTranslation: () => ({ t }), initReactI18next: { type: '3rdParty', init: vi.fn() } };
});
vi.mock('react-router-dom', () => ({ Link: () => null }));
vi.mock('../../../auth/AuthContext', () => ({ useAuth: () => ({ hasPermission: () => true }) }));
vi.mock('../../../classifiers/ClassifierProvider', () => ({ useClassifiers: () => classifiers }));
vi.mock('../shared/MaskedDateField', () => ({ MaskedDateField: () => null }));
vi.mock('../ProceedingOutcomeFields/ProceedingOutcomeFields', () => ({
  ProceedingOutcomeFields: () => null,
}));

const seen: { state?: CarrierPenaltyFormState } = {};
const onState = (state: CarrierPenaltyFormState) => {
  seen.state = state;
};
function Harness({ form }: { form?: CarrierPenaltyForm }) {
  const state = useCarrierPenaltyForm(form, vi.fn());
  useEffect(() => onState(state));
  // Nagu lehel: kuni vormi ei ole laaditud, välju ei näidata.
  return form ? <CarrierPenaltyFormFields state={state} gridClass="" readOnly={false} /> : null;
}

beforeAll(() => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
});
afterEach(cleanup);

describe('CarrierPenaltyFormFields', () => {
  it('vormi avamine ei kustuta salvestatud rikkumist ega märgi vormi muudetuks', async () => {
    const violation = { violationCode: 'VSI874', severityCode: 'VSI', isDetected: 'true' };
    const form = {
      id: '7',
      companyName: 'Näidis OÜ',
      violations5932008: [violation],
    } as unknown as CarrierPenaltyForm;
    const { rerender } = render(<Harness />, { wrapper: StrictMode });
    await act(async () => rerender(<Harness form={form} />));

    expect(seen.state?.formik.values.violations5932008).toEqual([violation]);
    expect(seen.state?.formik.dirty).toBe(false);
    expect(screen.getByRole('checkbox')).toHaveProperty('checked', true);
  });
});
