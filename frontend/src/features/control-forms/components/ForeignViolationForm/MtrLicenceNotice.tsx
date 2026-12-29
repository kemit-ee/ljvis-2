import { useTranslation } from 'react-i18next';
import { Alert, Button } from '@tedi-design-system/react/tedi';

const same = (a?: string | null, b?: string | null) =>
  (a ?? '').trim().toUpperCase() === (b ?? '').trim().toUpperCase();

/** Hoiatus, kui MTR-ist leitud tegevusloa number erineb NCR-teate või vormi numbrist. */
export function MtrLicenceNotice({
  mtrNumber,
  formNumber,
  ncrNumber,
  onUse,
}: {
  mtrNumber: string;
  formNumber?: string | null;
  ncrNumber?: string | null;
  onUse: () => void;
}) {
  const { t } = useTranslation();
  const formDiffers = !same(formNumber, mtrNumber);
  const ncrDiffers = !!ncrNumber?.trim() && !same(ncrNumber, mtrNumber);
  if (!formDiffers && !ncrDiffers) return null;

  return (
    <div className="mb-1">
      <Alert type="warning" size="small">
        {ncrDiffers
          ? t('forms.foreign_violation.mtrLicenceDiffersFromNcr', { number: mtrNumber, ncrNumber })
          : t('forms.foreign_violation.mtrLicenceDiffers', { number: mtrNumber })}{' '}
        {formDiffers && (
          <Button type="button" visualType="link" size="small" onClick={onUse}>
            {t('forms.foreign_violation.mtrLicenceUse')}
          </Button>
        )}
      </Alert>
    </div>
  );
}
