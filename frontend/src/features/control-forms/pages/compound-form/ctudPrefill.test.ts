import { describe, expect, it } from 'vitest';
import type { CtudRequest } from '../../../erru/types';
import { canCreateCompoundFromCtud, ctudToCompoundForm } from './ctudPrefill';

const request = (over: object = {}, content: object | null = {}) =>
  ({
    direction: 'outgoing',
    responseStatusCode: 'Found',
    ctudTo: 'LV',
    transportUndertakingName: 'küsitud nimi',
    communityLicenceNumber: null,
    vehicleRegistrationNumber: 'AB1234',
    vehicleRegistrationCountry: 'LV',
    responseContent: content && {
      transportUndertakingName: 'SIA Vedaja',
      address: { address: 'Brīvības 1', postCode: 'LV-1010', city: 'Riga', country: 'LV' },
      ...content,
    },
    ...over,
  }) as unknown as CtudRequest;

describe('ctudPrefill', () => {
  it('täidab ettevõtte, aadressi, loa ja sõiduki andmed', () => {
    expect(ctudToCompoundForm(request({}, { certifiedTrueCopyDetails: [{ trueCopyNumber: 'TC-1' }] }))).toEqual({
      companyName: 'SIA Vedaja',
      companyCountryCode: 'LV',
      companyAddressLine1: 'Brīvības 1',
      companyCity: 'Riga',
      companyPostalCode: 'LV-1010',
      companyActivityLicenceCopyNumber: 'TC-1',
      vehicleRegNr: 'AB1234',
      vehicleCountryCode: 'LV',
    });
  });

  it('ei arva numbrit, kui vastuses on mitu ja päringus polnud ühtegi', () => {
    const copies = { certifiedTrueCopyDetails: [{ trueCopyNumber: 'A' }, { trueCopyNumber: 'B' }] };
    expect(ctudToCompoundForm(request({}, copies)).companyActivityLicenceCopyNumber).toBe('');
    expect(ctudToCompoundForm(request({ communityLicenceNumber: 'B' }, copies)).companyActivityLicenceCopyNumber).toBe('B');
    expect(ctudToCompoundForm(request({}, { communityLicenceDetails: [{ communityLicenceNumber: 'L1' }] })).companyActivityLicenceCopyNumber).toBe('L1');
  });

  it('kõigile riikidele saadetud päringu ZZ ei ole riik', () => {
    expect(ctudToCompoundForm(request({ ctudTo: 'ZZ' }, { address: null })).companyCountryCode).toBe('');
  });

  it('kaarti saab luua ainult väljuva päringu positiivsest vastusest', () => {
    expect(canCreateCompoundFromCtud(request())).toBe(true);
    expect(canCreateCompoundFromCtud(request({ responseStatusCode: 'NotFound' }))).toBe(false);
    expect(canCreateCompoundFromCtud(request({ direction: 'incoming' }))).toBe(false);
    expect(canCreateCompoundFromCtud(request({}, null))).toBe(false);
  });
});
