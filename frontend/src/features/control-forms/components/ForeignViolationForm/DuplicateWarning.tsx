import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Alert } from '@tedi-design-system/react/tedi';

/** Hoiatus tõenäolise duplikaadi kohta. Link avaneb uues kaardis, et pooleli vorm ei läheks kaotsi. */
export function DuplicateWarning({
  duplicate,
}: {
  duplicate: { id: number; formNumber: string } | null;
}) {
  const { t } = useTranslation();
  if (!duplicate) return null;
  return (
    <Alert icon="warning" className="mb-1" type="warning" size="small">
      {t('forms.foreign_violation.duplicateWarning')}{' '}
      <Link to={`/control-forms/foreign-violation/${duplicate.id}`} target="_blank" rel="noopener">
        {duplicate.formNumber}
      </Link>
    </Alert>
  );
}
