import type { DriveRestForm } from '../../types';

const APPLIED = 'RAKENDATAKSE';

type Values = Partial<DriveRestForm> | null | undefined;
type SyncedFields = Pick<DriveRestForm, 'spApplicability' | 'tachographTypeCode'>;

const carried = (driver: Values): Required<SyncedFields> =>
  driver?.spApplicability === APPLIED
    ? { spApplicability: APPLIED, tachographTypeCode: driver.tachographTypeCode ?? '' }
    : { spApplicability: '', tachographTypeCode: '' };

/**
 * Märge „Rakendatakse" ja sõidumeeriku liik kanduvad autojuhi vormilt meeskonnaliikme vormile
 * (päevade arvud mitte). Muudetakse ainult välju, mis on tühjad või juhi vormilt varem üle tulnud,
 * et ametniku enda sisestatud erinev väärtus alles jääks.
 */
export function driverToTeammateSync(
  driver: Values,
  previousDriver: Values,
  teammate: Values,
): SyncedFields {
  const next = carried(driver);
  const previous = carried(previousDriver);
  const applicability = teammate?.spApplicability ?? '';
  const tachograph = teammate?.tachographTypeCode ?? '';
  if (applicability !== '' && applicability !== previous.spApplicability && applicability !== next.spApplicability) {
    return {};
  }

  const result: SyncedFields = {};
  if (next.spApplicability !== previous.spApplicability && next.spApplicability !== applicability) {
    result.spApplicability = next.spApplicability;
  }
  if (
    next.tachographTypeCode !== previous.tachographTypeCode &&
    next.tachographTypeCode !== tachograph &&
    (tachograph === '' || tachograph === previous.tachographTypeCode)
  ) {
    result.tachographTypeCode = next.tachographTypeCode;
  }
  return result;
}
