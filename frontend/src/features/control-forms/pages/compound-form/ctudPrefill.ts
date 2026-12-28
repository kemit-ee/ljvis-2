import type { CtudRequest } from '../../../erru/types';
import type { CompoundForm } from '../../types';

/** Navigeerimise olek, millega CTUD vastuse leht avab uue koondvormi. */
export interface CompoundFormNavigationState {
  compoundPrefill?: Partial<CompoundForm>;
}

export const canCreateCompoundFromCtud = (request: CtudRequest) =>
  request.direction === 'outgoing' &&
  request.responseStatusCode === 'Found' &&
  !!request.responseContent;

/** Üks kindel number: päringus küsitu, muidu vastuse ainus ärakiri või ainus tegevusluba. */
function licenceNumber(request: CtudRequest): string {
  const copies = request.responseContent?.certifiedTrueCopyDetails ?? [];
  const licences = request.responseContent?.communityLicenceDetails ?? [];
  const asked = request.communityLicenceNumber?.trim();
  if (asked && copies.some((c) => c.trueCopyNumber?.trim() === asked)) return asked;
  if (copies.length === 1 && copies[0].trueCopyNumber) return copies[0].trueCopyNumber;
  if (asked) return asked;
  return licences.length === 1 ? (licences[0].communityLicenceNumber ?? '') : '';
}

/** Koondvormi üldosa algväärtused positiivsest CTUD vastusest. */
export function ctudToCompoundForm(request: CtudRequest): Partial<CompoundForm> {
  const content = request.responseContent;
  const address = content?.address;
  return {
    companyName: content?.transportUndertakingName || request.transportUndertakingName || '',
    // ZZ = päring kõigile liikmesriikidele, mitte riigi kood
    companyCountryCode: address?.country || (request.ctudTo === 'ZZ' ? '' : request.ctudTo) || '',
    companyAddressLine1: address?.address ?? '',
    companyCity: address?.city ?? '',
    companyPostalCode: address?.postCode ?? '',
    companyActivityLicenceCopyNumber: licenceNumber(request),
    vehicleRegNr: request.vehicleRegistrationNumber ?? '',
    vehicleCountryCode: request.vehicleRegistrationCountry ?? '',
  };
}
