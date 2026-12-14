// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { XroadQueryPage } from './XroadQueryPage';
import { ApiError, postSilent } from '../../../../shared/api/client';

const perms = new Set<string>();
vi.mock('@tedi-design-system/react/tedi', async () => (await import('../../../control-forms/testSupport/tediMock')).tediMock);
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }));
vi.mock('../../../auth/AuthContext', () => ({ useAuth: () => ({ hasPermission: (p: string) => perms.has(p) }) }));
vi.mock('../../../../shared/api/client', async (original) => ({
  ...(await original<typeof import('../../../../shared/api/client')>()),
  postSilent: vi.fn(),
}));
vi.mock('../../../control-forms/components/shared/MaskedDateField', () => ({
  MaskedDateField: ({ id, onSelect }: { id: string; onSelect: (v: Date) => void }) => (
    <input id={id} onChange={(e) => onSelect(new Date(e.target.value))} />
  ),
}));

const type = (name: string, v: string) =>
  fireEvent.change(document.getElementById(`xroadQuery-${name}`) as HTMLInputElement, { target: { value: v } });
const submit = () => screen.getByText('xroadQuery.submit') as HTMLButtonElement;
const show = (query = 'penalties') =>
  render(
    <MemoryRouter initialEntries={[`/admin/xroad-queries?query=${query}`]}>
      <XroadQueryPage />
    </MemoryRouter>,
  );

describe('XroadQueryPage', () => {
  beforeEach(() => {
    perms.clear();
    perms.add('control_form.punishment_register');
    perms.add('xtee.query');
    vi.mocked(postSilent).mockReset();
  });
  afterEach(cleanup);

  it('is forbidden without the X-tee query permission', () => {
    perms.delete('xtee.query');
    show();
    expect(screen.getByText('common.forbidden')).toBeTruthy();
  });

  it('offers penalties only with the punishment register permission', () => {
    perms.delete('control_form.punishment_register');
    show();
    expect(document.getElementById('xroadQuery-cpcDocumentNumber')).toBeTruthy();
    expect(document.getElementById('xroadQuery-registryCode')).toBeNull();
  });

  it('enables the query only for one complete, well-formed identification block', () => {
    show();
    expect(submit().disabled).toBe(true);
    type('personalCode', '4900101');
    expect(submit().disabled).toBe(true);
    type('personalCode', '49001010000');
    expect(submit().disabled).toBe(false);
    type('registryCode', '12345678');
    expect(submit().disabled).toBe(true);
    expect(screen.getByText('xroadQuery.onlyOneBlockFilled')).toBeTruthy();
  });

  it('sends every field and shows the answer, the raw JSON and the XML', async () => {
    vi.mocked(postSilent).mockResolvedValue({
      data: { obligations: [], classifiersResolved: true },
      raw: { json: { body: 'b' }, xml: '<Envelope/>' },
    });
    show();
    type('personalCode', '49001010000');
    fireEvent.click(submit());
    await waitFor(() => expect(screen.getByText('<Envelope/>')).toBeTruthy());
    expect(screen.getByText('validPenalties.none')).toBeTruthy();
    expect(postSilent).toHaveBeenCalledWith('/v1/xroad/etoimik/kehtivad-karistused', {
      personalCode: '49001010000',
      firstName: '',
      lastName: '',
      birthDate: '',
      registryCode: '',
      sourceType: 'xroad_query',
      sourceRecordId: '',
      includeRaw: true,
    });
  });

  it('shows the raw answer of a failed MTR query and says when there is no XML', async () => {
    vi.mocked(postSilent).mockRejectedValue(
      new ApiError('x', 502, { error: 'XTR_ERROR', raw: { json: { error: 'upstream_soap_fault' }, xml: null } }),
    );
    show('mtrGoodRepute');
    type('cpcDocumentNumber', '02193 K');
    type('cpcDocumentIssueCountry', 'EE');
    type('cpcDocumentIssueDate', '2007-12-11');
    fireEvent.click(submit());
    await waitFor(() => expect(screen.getByText('xroadQuery.noXml')).toBeTruthy());
    expect(document.getElementById('xroadQueryJson')?.textContent).toContain('upstream_soap_fault');
  });
});
