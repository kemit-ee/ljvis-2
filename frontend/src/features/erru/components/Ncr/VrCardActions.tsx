import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from '@tedi-design-system/react/tedi';

/**
 * Välisriigi rikkumise kaardi loomine või avamine NCR-teatest. Ikooninupp teeb sama uues
 * aknas, et teade ja kaart oleksid korraga nähtavad.
 */
export function VrCardActions({
  formKey,
  creating,
  onCreate,
}: {
  formKey: number | null;
  creating: boolean;
  onCreate: (inNewWindow: boolean) => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const url = `/control-forms/foreign-violation/${formKey}`;

  return (
    <>
      <Button
        type="button"
        visualType="secondary"
        iconLeft={formKey ? undefined : 'add'}
        onClick={() => (formKey ? navigate(url) : onCreate(false))}
        disabled={creating}
      >
        {t(formKey ? 'erru.ncr.form.openVr' : 'erru.ncr.form.createVr')}
      </Button>
      <Button
        type="button"
        visualType="neutral"
        icon="open_in_new"
        onClick={() => (formKey ? window.open(url, '_blank', 'noopener') : onCreate(true))}
        disabled={creating}
      >
        {t(formKey ? 'erru.ncr.form.openVrNewWindow' : 'erru.ncr.form.createVrNewWindow')}
      </Button>
    </>
  );
}
