import { useRef, useState } from 'react';
import { searchMtrSoidukikaart } from '../api';

interface UseMtrLicenceSearchOptions {
  /** Millise vormi juurest päring tehti; jõuab X-tee logisse. */
  sourceType: string;
  onLicenceFound: (licenceCopyNumber: string) => void;
}

interface MtrLicenceSearchParams {
  companyCountryCode?: string | null;
  companyRegCode?: string | null;
  vehicleRegNr?: string | null;
}

/**
 * Tegevusloa kinnitatud ärakirja number MTR-ist (soidukikaart). Päring käib vedaja registrikoodi
 * järgi; vastusest valitakse kaart, mille sõidukite hulgas on vormil olev registreerimismärk.
 * `error` on tõlkevõti, sest kasutajale tuleb eri põhjusi eristada.
 */
export function useMtrLicenceSearch({ sourceType, onLicenceFound }: UseMtrLicenceSearchOptions) {
  const [error, setError] = useState<string | null>(null);
  // Hiljem alustatud otsing tühistab varasema, et aeglane vastus uuemat üle ei kirjutaks.
  const latest = useRef(0);

  const search = async ({
    companyCountryCode,
    companyRegCode,
    vehicleRegNr,
  }: MtrLicenceSearchParams) => {
    const current = ++latest.current;
    setError(null);
    // MTR-is on ainult Eesti vedajad.
    if (companyCountryCode !== 'EE') {
      setError('forms.compound.mtrError.notEstonianCompany');
      return;
    }
    const regCode = companyRegCode?.trim();
    const regNr = vehicleRegNr?.trim().toUpperCase();
    if (!regCode || !regNr) {
      setError('forms.compound.mtrError.missingFields');
      return;
    }
    try {
      const result = await searchMtrSoidukikaart(regCode, sourceType);
      if (current !== latest.current) return;
      if (!result) {
        setError('forms.compound.mtrError.companyNotFound');
        return;
      }
      const card = result.vehicleCards.find((c) =>
        c.vehicles.some((v) => v.registrationNumber.trim().toUpperCase() === regNr),
      );
      if (!card) {
        setError('forms.compound.mtrError.licenceNotFound');
        return;
      }
      onLicenceFound(card.registrationNumber);
    } catch {
      if (current === latest.current) setError('forms.compound.mtrError.requestFailed');
    }
  };

  return { search, error, setError };
}
