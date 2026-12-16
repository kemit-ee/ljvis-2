// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getRelatedDriverForms } from '../../api';
import { WithRelatedDriverCards } from './RelatedDriverCards';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string, o?: { total: number }) => (o ? `${k}:${o.total}` : k) }),
}));
vi.mock('../../api', () => ({ getRelatedDriverForms: vi.fn() }));

const search = vi.mocked(getRelatedDriverForms);
const driver = { personalCodeEe: '38001010000', firstName: 'Mari', lastName: 'Maasikas', birthDate: '1980-01-01' };
const row = {
  compoundFormKey: 1,
  compoundFormNumber: 'K-1',
  compoundStatus: 'published',
  controlDate: '2026-01-02',
  formType: 'vehicle_technical',
  formKey: 10,
  formNumber: 'T-10',
  status: 'published',
  hasViolation: true,
};

const show = (props: Partial<Parameters<typeof WithRelatedDriverCards>[0]> = {}) =>
  render(
    <MemoryRouter>
      <WithRelatedDriverCards driver={driver} excludeFormKey="5" {...props}>
        <span>väljad</span>
      </WithRelatedDriverCards>
    </MemoryRouter>,
  );

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('WithRelatedDriverCards', () => {
  it('lists sub-forms under their card, links only published ones and marks violations', async () => {
    search.mockResolvedValue([
      row,
      { ...row, formType: 'adr', formKey: 11, formNumber: 'A-11', status: 'confirmed', hasViolation: false },
    ]);
    show();

    expect(await screen.findByText('forms.compound.related.title:1', {}, { timeout: 2000 })).toBeTruthy();
    expect(search).toHaveBeenCalledWith({ ...driver, personalCodeForeign: '', excludeFormKey: '5' });
    expect(screen.getByRole('link', { name: 'K-1 · 02.01.2026' }).getAttribute('href')).toBe('/control-forms/compound/1');
    expect(screen.getByRole('link', { name: /T-10/ }).getAttribute('href')).toBe('/control-forms/vehicle-technical/10');
    expect(screen.queryByRole('link', { name: /A-11/ })).toBeNull();
    expect(screen.getByText(/A-11/)).toBeTruthy();
    // koondkaart ja rikkumisega alamvorm
    expect(screen.getAllByText('forms.compound.related.withViolation')).toHaveLength(2);
  });

  it('does not link an unpublished compound card', async () => {
    search.mockResolvedValue([{ ...row, compoundStatus: 'confirmed', hasViolation: false }]);
    show();

    expect(await screen.findByText('02.01.2026', {}, { timeout: 2000 })).toBeTruthy();
    expect(screen.queryByRole('link', { name: /K-1/ })).toBeNull();
    expect(screen.queryByText('forms.compound.related.withViolation')).toBeNull();
  });

  it('shows an error when the search fails', async () => {
    search.mockRejectedValue(new Error('x'));
    show();

    expect(await screen.findByText('forms.compound.related.error', {}, { timeout: 2000 })).toBeTruthy();
  });

  it.each([
    ['person is not identified yet', { driver: { personalCodeEe: '38001010000' } }],
    ['only a partial code and no birth date', { driver: { personalCodeEe: '3800', firstName: 'M', lastName: 'M' } }],
    ['the block is disabled', { enabled: false }],
  ])('does not search when %s', async (_name, props) => {
    show(props);
    await new Promise((resolve) => setTimeout(resolve, 600));

    expect(search).not.toHaveBeenCalled();
    expect(screen.getByText('väljad')).toBeTruthy();
  });
});
