import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Card, Heading, Text } from '@tedi-design-system/react/tedi';
import { AsyncButton } from '../../../../shared/components/AsyncButton';
import { DeleteConfirmModal } from '../../../../shared/components/DeleteConfirmModal';
import { FormNotFoundView } from '../../../../shared/components/FormNotFoundView';
import { BREAKPOINTS, FORM_TYPE } from '../../../../constants/constants';
import { useMediaQuery } from '../../../../hooks/useMediaQuery';
import { useAuth } from '../../../auth/AuthContext';
import { useClassifierScopeActive } from '../../../classifiers/ClassifierProvider';
import { deleteCarrierPenaltyForm, getCarrierPenaltyFormSnapshot } from '../../api';
import { CarrierPenaltyFormFields } from '../../components/CarrierPenalty/CarrierPenaltyFormFields';
import { EtoimikQueryCard } from '../../components/EtoimikQueryCard/EtoimikQueryCard';
import { FormPrintButton } from '../../components/FormPrintButton/FormPrintButton';
import { FormVersionsTable } from '../../components/FormVersionsTable/FormVersionsTable';
import { ValidPenaltiesCard } from '../../components/ValidPenaltiesCard/ValidPenaltiesCard';
import { FileUploadBlock } from '../../components/shared/FileUploadBlock';
import { canManuallyPublish, PUNISHMENT_REGISTER_PERMISSION } from '../../proceedingOutcome';
import type { CarrierPenaltyForm, Driver } from '../../types';
import { isNaturalPerson, toFormValues } from './carrierPenaltyValues';
import { useCarrierPenaltyForm } from './useCarrierPenaltyForm';
import { useCarrierPenaltyFormDetail } from './useCarrierPenaltyFormDetail';
import styles from './CarrierPenaltyFormPage.module.css';

type Notice = 'savedNote' | 'confirmedNote' | 'publishedNote';

export function CarrierPenaltyFormPage() {
  const { id, snapshotId } = useParams<{ id: string; snapshotId?: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { hasPermission } = useAuth();
  const isDesktop = useMediaQuery(BREAKPOINTS.DESKTOP);
  const gridClass = styles[isDesktop ? 'form-grid-desktop' : 'form-grid-mobile'];
  const justCreated = !!(location.state as { justCreated?: boolean } | null)?.justCreated;

  const canWrite = hasPermission('carrier_penalty_form.write');
  const forbidden = !canWrite && !hasPermission('carrier_penalty_form.read');

  const [isEditActive, setIsEditActive] = useState(justCreated);
  // ADR-011: klassifikaatori vormipiirang kehtib ainult muutmisrežiimis
  useClassifierScopeActive(isEditActive);
  const [notice, setNotice] = useState<Notice | null>(justCreated ? 'savedNote' : null);
  const [versionsRefreshKey, setVersionsRefreshKey] = useState(0);

  const { form, loading, refetch } = useCarrierPenaltyFormDetail(snapshotId ? undefined : id);
  const [snapshot, setSnapshot] = useState<CarrierPenaltyForm | null>(null);
  const [snapshotLoading, setSnapshotLoading] = useState(!!snapshotId);

  useEffect(() => {
    if (!snapshotId || !id) return;
    setSnapshotLoading(true);
    getCarrierPenaltyFormSnapshot(snapshotId, id)
      .then(setSnapshot)
      .catch(console.error)
      .finally(() => setSnapshotLoading(false));
  }, [snapshotId, id]);

  useEffect(() => {
    if (form?.status === 'saved' && canWrite) setIsEditActive(true);
  }, [form?.status, canWrite]);

  const afterWrite = (next: Notice, keepEditing: boolean) => {
    window.scrollTo(0, 0);
    setIsEditActive(keepEditing);
    setNotice(next);
    setVersionsRefreshKey((k) => k + 1);
    refetch();
  };

  const state = useCarrierPenaltyForm(
    form ?? undefined,
    () => afterWrite('savedNote', form?.status === 'saved'),
    () => afterWrite('confirmedNote', false),
    () => afterWrite('publishedNote', false),
  );
  const { formik, formError } = state;

  if (forbidden) return <Text>{t('common.forbidden')}</Text>;
  if (snapshotId ? snapshotLoading : loading && !form) return <Text>{t('common.loading')}</Text>;
  const shown = snapshotId ? snapshot : form;
  if (!shown) return <FormNotFoundView title={t('forms.carrier_penalty_form')} />;

  const title = shown.formNumber
    ? `${shown.formNumber}/${shown.version ?? 1}`
    : t('forms.carrier_penalty_form');
  const files = (disabled: boolean) => (
    <Card className="mb-1">
      <Card.Content>
        <Heading element="h3" className="mb-1">{t('forms.shared.files.label')}</Heading>
        <FileUploadBlock
          formPath="carrier-penalty"
          formNumber={shown.formNumber}
          disabled={disabled}
          label={t('form.files.title')}
        />
      </Card.Content>
    </Card>
  );

  if (snapshotId) {
    return (
      <div>
        <Card>
          <Card.Content className="pb-0">
            <div className="card-main"><Heading element="h1">{title}</Heading></div>
            <CarrierPenaltyFormFields
              state={state}
              snapshotValues={toFormValues(shown)}
              gridClass={gridClass}
              readOnly
              // Varasema versiooni tulemust ei saa muuta, seega näidatakse seda alati lugemiseks.
              formStatus={shown.enforcementDecision || shown.proceedingClosureBasis ? 'published' : undefined}
            />
            {files(true)}
          </Card.Content>
        </Card>
        <div className="page-actions">
          <div className="page-actions-buttons">
            <FormPrintButton
              endpoint="/v1/control-forms/carrier-penalty/read/print"
              id={id}
              snapshotId={snapshotId}
            />
          </div>
        </div>
      </div>
    );
  }

  const status = shown.status;
  const locked = status === 'confirmed' || status === 'published';
  const canEdit = canWrite && locked && hasPermission('control_form.edit_locked');
  const canDelete = canWrite && status !== 'deleted' && hasPermission('control_form.delete');
  const canPublish =
    canWrite &&
    status === 'confirmed' &&
    canManuallyPublish(formik.values, hasPermission(PUNISHMENT_REGISTER_PERMISSION));

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deleteCarrierPenaltyForm(id, status ?? '');
      navigate('/', { state: { justCreated: true } });
    } catch (e) {
      console.error('Delete failed', e);
    }
  };

  const punished: Driver[] = isNaturalPerson(shown.subjectType)
    ? [
        {
          personalCodeEe: shown.punishedPersonIdCode ?? '',
          firstName: shown.punishedPersonFirstName ?? '',
          lastName: shown.punishedPersonLastName ?? '',
          birthDate: shown.punishedPersonBirthDate ?? '',
          citizenshipCode: '',
          personalCodeForeign: '',
        },
      ]
    : [];

  return (
    <div>
      {hasPermission(PUNISHMENT_REGISTER_PERMISSION) && (
        <>
          {/* E-toimiku otsuse päringul on sisendiks ainult füüsiline isik. */}
          {punished.length > 0 && shown.proceedingReferenceNumber && (
            <EtoimikQueryCard
              drivers={punished}
              referenceNumberOptions={[
                {
                  label: `${shown.formNumber ?? ''} — ${shown.proceedingReferenceNumber}`,
                  value: shown.proceedingReferenceNumber,
                  proceedingType: shown.proceedingType ?? undefined,
                },
              ]}
              compoundFormKey={Number(shown.id)}
              sourceType="carrier_penalty_form"
            />
          )}
          <ValidPenaltiesCard
            drivers={punished}
            company={{
              name: shown.companyName,
              regCode: shown.companyRegCode,
              countryCode: shown.companyCountryCode,
            }}
            sourceType="carrier_penalty_form"
            sourceRecordId={shown.id ?? ''}
          />
        </>
      )}
      {notice && (
        <Alert
          icon="check_circle"
          className="mb-1"
          onClose={() => setNotice(null)}
          type="success"
          size="small"
        >
          {t(`forms.${notice}`)}
        </Alert>
      )}
      {formError && (
        <Alert type="danger" size="small" className="mb-1">{formError}</Alert>
      )}
      {isEditActive && formik.dirty && (
        <Alert icon="warning" type="warning" size="small" className="mb-1">
          {t('forms.carrier_penalty.unsavedChangesWarning')}
        </Alert>
      )}
      <Card>
        <Card.Content className="pb-0">
          <div className="card-main"><Heading element="h1">{title}</Heading></div>
          <form onSubmit={formik.handleSubmit}>
            <CarrierPenaltyFormFields
              state={state}
              gridClass={gridClass}
              readOnly={!isEditActive}
              formStatus={status}
            />
            {files(!isEditActive)}
            {id && (
              <FormVersionsTable
                formId={id}
                formType={FORM_TYPE.CARRIER_PENALTY}
                refreshKey={versionsRefreshKey}
              />
            )}
          </form>
        </Card.Content>
      </Card>

      <div className="page-actions">
        <div className="page-actions-buttons">
          <FormPrintButton endpoint="/v1/control-forms/carrier-penalty/read/print" id={id} />
          {isEditActive ? (
            <>
              <Button
                type="button"
                visualType="secondary"
                onClick={() => {
                  state.resetForm();
                  setIsEditActive(false);
                }}
              >
                {t('common.cancel')}
              </Button>
              <AsyncButton type="button" onClick={state.save}>{t('common.save')}</AsyncButton>
              {canWrite && status === 'saved' && (
                <AsyncButton type="button" onClick={state.triggerConfirm}>
                  {t('common.confirm')}
                </AsyncButton>
              )}
              {canDelete && <DeleteConfirmModal onDelete={handleDelete} />}
            </>
          ) : (
            <>
              {(canEdit || (canWrite && status === 'saved')) && (
                <Button
                  type="button"
                  iconLeft="edit"
                  visualType="secondary"
                  onClick={() => setIsEditActive(true)}
                >
                  {t('common.edit')}
                </Button>
              )}
              {canPublish && (
                <AsyncButton type="button" onClick={state.triggerPublish}>
                  {t('common.publish')}
                </AsyncButton>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
