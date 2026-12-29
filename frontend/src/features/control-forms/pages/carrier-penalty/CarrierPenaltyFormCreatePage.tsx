import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Card, Heading, Text } from '@tedi-design-system/react/tedi';
import { AsyncButton } from '../../../../shared/components/AsyncButton';
import { BREAKPOINTS } from '../../../../constants/constants';
import { useMediaQuery } from '../../../../hooks/useMediaQuery';
import { useAuth } from '../../../auth/AuthContext';
import { useClassifierScopeActive } from '../../../classifiers/ClassifierProvider';
import { CarrierPenaltyFormFields } from '../../components/CarrierPenalty/CarrierPenaltyFormFields';
import { FormPrintButton } from '../../components/FormPrintButton/FormPrintButton';
import { FileUploadBlock } from '../../components/shared/FileUploadBlock';
import { useCarrierPenaltyForm } from './useCarrierPenaltyForm';
import styles from './CarrierPenaltyFormPage.module.css';

export function CarrierPenaltyFormCreatePage() {
  useClassifierScopeActive(true); // ADR-011
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const isDesktop = useMediaQuery(BREAKPOINTS.DESKTOP);
  const gridClass = styles[isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'];

  const state = useCarrierPenaltyForm(undefined, (id) => {
    window.scrollTo(0, 0);
    navigate(`/control-forms/carrier-penalty/${id}`, { state: { justCreated: true } });
  });

  if (!hasPermission('carrier_penalty_form.write')) return <Text>{t('common.forbidden')}</Text>;

  return (
    <form onSubmit={state.formik.handleSubmit}>
      <Card>
        <Card.Content className="pb-0">
          <div className="card-main">
            <Heading element="h1">{t('forms.carrier_penalty_form')}</Heading>
          </div>
          {state.formError && (
            <Alert type="danger" size="small" className="mb-1">{state.formError}</Alert>
          )}
          <CarrierPenaltyFormFields state={state} gridClass={gridClass} readOnly={false} />
          <Card className="mb-1">
            <Card.Content>
              <Heading element="h3" className="mb-1">{t('forms.shared.files.label')}</Heading>
              <FileUploadBlock formPath="carrier-penalty" disabled label={t('form.files.title')} />
            </Card.Content>
          </Card>
        </Card.Content>
      </Card>
      <div className="page-actions">
        <div className="page-actions-buttons">
          <FormPrintButton endpoint="/v1/control-forms/carrier-penalty/read/print" />
          <AsyncButton type="button" onClick={state.save}>{t('common.save')}</AsyncButton>
        </div>
      </div>
    </form>
  );
}
