import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Text,
  Alert,
  Heading,
  Card,
} from '@tedi-design-system/react/tedi';
import { useForeignViolationForm } from './useForeignViolationForm';
import { useFormDetail } from './useFormDetail.ts';
import { useAuth } from '../../../auth/AuthContext';
import { useIsAdmin } from '../../../../hooks/useIsAdmin';
import { useMediaQuery } from '../../../../hooks/useMediaQuery';
import { BREAKPOINTS, FORM_TYPE } from '../../../../constants/constants';
import { useCanUseAdministrativeProcedure } from '../../../../hooks/useCanUseAdministrativeProcedure';
import {
  deleteForeignViolationForm,
  getForeignViolationFormSnapshot,
} from '../../api';
import { DuplicateWarning } from '../../components/ForeignViolationForm/DuplicateWarning';
import { ForeignViolationFormFields } from '../../components/ForeignViolationForm/ForeignViolationFormFields.tsx';
import { DeleteConfirmModal } from '../../../../shared/components/DeleteConfirmModal.tsx';
import { AsyncButton } from '../../../../shared/components/AsyncButton';
import { FormVersionsTable } from '../../components/FormVersionsTable/FormVersionsTable.tsx';
import { FormPrintButton } from '../../components/FormPrintButton/FormPrintButton';
import { useClassifierScopeActive } from '../../../classifiers/ClassifierProvider';
import { FormLoadError } from '../../../../shared/components/FormLoadError';

export function ForeignViolationFormPage() {
  const { id, snapshotId } = useParams<{ id: string; snapshotId?: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { hasPermission } = useAuth();
  const isDesktop = useMediaQuery(BREAKPOINTS.DESKTOP);

  const forbidden = !(
    hasPermission('foreign_violation_form.read') ||
    hasPermission('foreign_violation_form.write') ||
    hasPermission('control_form.view_unpublished')
  );

  const [isEditActive, setIsEditActive] = useState(
    !!(location.state as { justCreated?: boolean })?.justCreated,
  );
  // ADR-011: klassifikaatori vormipiirang kehtib ainult muutmisrežiimis
  useClassifierScopeActive(isEditActive);
  const [showSavedAlert, setShowSavedAlert] = useState(
    !!(location.state as { justCreated?: boolean })?.justCreated,
  );
  const [showConfirmedAlert, setShowConfirmedAlert] = useState(false);
  const [showPublishedAlert, setShowPublishedAlert] = useState(false);
  const [versionsRefreshKey, setVersionsRefreshKey] = useState(0);

  const { form, loading, refetch } = useFormDetail(snapshotId ? undefined : id);
  const [snapshot, setSnapshot] = useState<
    import('../../types').ForeignViolationForm | null
  >(null);
  const [snapshotLoading, setSnapshotLoading] = useState(!!snapshotId);

  useEffect(() => {
    if (!snapshotId) return;
    setSnapshotLoading(true);
    getForeignViolationFormSnapshot(snapshotId, id!)
      .then((res) => setSnapshot(Array.isArray(res) ? res[0] : res))
      .catch(console.error)
      .finally(() => setSnapshotLoading(false));
  }, [snapshotId]);

  useEffect(() => {
    if (form?.status === 'saved') {
      setIsEditActive(true);
    }
  }, [form?.status]);

  const isAdmin = useIsAdmin();
  const canUseAdministrativeProcedure = useCanUseAdministrativeProcedure();

  // Kinnitatud ja avalikustatud kaarti võib muuta iga kirjutamisõigusega kasutaja.
  const canEdit =
    (isAdmin || hasPermission('foreign_violation_form.write')) &&
    (form?.status === 'confirmed' || form?.status === 'published');
  const canDelete = isAdmin && form?.status !== 'deleted';
  const canConfirm =
    (isAdmin || hasPermission('foreign_violation_form.write')) &&
    form?.status === 'saved';
  const canPublish =
    (isAdmin || hasPermission('foreign_violation_form.write')) &&
    form?.status === 'confirmed';

  const handleEditSaved = () => {
    window.scrollTo(0, 0);
    setIsEditActive(form?.status === 'saved');
    setShowSavedAlert(true);
    setShowConfirmedAlert(false);
    setShowPublishedAlert(false);
    setVersionsRefreshKey((k) => k + 1);
    refetch();
  };

  const handleConfirmed = () => {
    // p.7: kinnitamisel scroll-to-top eemaldatud kliendi soovil (jääb
    // alles salvestamisel handleEditSaved-is ja avalikustamisel
    // handlePublished-is).
    setIsEditActive(false);
    setShowSavedAlert(false);
    setShowConfirmedAlert(true);
    setShowPublishedAlert(false);
    setVersionsRefreshKey((k) => k + 1);
    refetch();
  };

  const handlePublished = () => {
    window.scrollTo(0, 0);
    setIsEditActive(false);
    setShowSavedAlert(false);
    setShowConfirmedAlert(false);
    setShowPublishedAlert(true);
    setVersionsRefreshKey((k) => k + 1);
    refetch();
  };

  const {
    formik,
    structureUnits,
    orgOptions,
    handleOrgChange,
    handleStructuralUnitChange,
    companySearchError,
    setCompanySearchError,
    vehicleSearchError,
    setVehicleSearchError,
    licenceCopyNumberError,
    setLicenceCopyNumberError,
    mtrLicenceCopyNumber,
    duplicateWarning,
    handleCompanyRegCodeSearch,
    handleCompanyNameSearch,
    handleVehicleSearch,
    handleLicenceCopyNumberSearch,
    companyPickerResults,
    onCompanyPicked,
    closeCompanyPicker,
    associatedPersons,
    associatedPersonsLoading,
    triggerConfirm,
    triggerPublish,
    counties,
    companyCitiesParishes,
    handleCompanyCountyChange,
    inspectionCitiesParishes,
    handleInspectionRegionChange,
  } = useForeignViolationForm(
    form ?? undefined,
    handleEditSaved,
    handleConfirmed,
    handlePublished,
    isEditActive,
  );

  const handleDelete = async () => {
    if (!id || !form) return;
    try {
      await deleteForeignViolationForm(id, form.formNumber, form.status ?? '');
      navigate(`/`, { state: { justCreated: true } });
    } catch (e) {
      console.error('Delete failed', e);
    }
  };

  if (snapshotId) {
    if (snapshotLoading) return <Text>{t('common.loading')}</Text>;
    if (forbidden) return <Text>{t('common.forbidden')}</Text>;
    if (!snapshot) return <FormLoadError />;
    return (
      <div>
        <Card>
          <Card.Content className="pb-0">
            <div className="card-main">
              <Heading element="h1">
                {snapshot.formNumber
                  ? `${snapshot.formNumber}/${(snapshot as { version?: number }).version ?? 1}`
                  : t('forms.foreign_violation_form')}
              </Heading>
            </div>
            <ForeignViolationFormFields
              formik={
                {
                  values: snapshot,
                  errors: {},
                  touched: {},
                  setFieldValue: () => Promise.resolve(),
                } as never
              }
              readOnly
              isDesktop={isDesktop}
              orgOptions={orgOptions}
              structureUnits={structureUnits}
              formType={FORM_TYPE.FOREIGN_VIOLATION}
              ncr={snapshot.ncrSource}
            />

            {id && (
              <FormVersionsTable
                formId={id}
                formType={FORM_TYPE.FOREIGN_VIOLATION}
                refreshKey={versionsRefreshKey}
              />
            )}
          </Card.Content>
        </Card>
        <div className="page-actions">
          <div className="page-actions-buttons">
            <FormPrintButton
              endpoint="/v1/control-forms/foreign-violation-form/read/print"
              id={id}
              snapshotId={snapshotId}
            />
          </div>
        </div>
      </div>
    );
  }

  if (loading && !form) return <Text>{t('common.loading')}</Text>;
  if (forbidden) return <Text>{t('common.forbidden')}</Text>;
  if (!form) return <FormLoadError />;

  return (
    <div>
      {showSavedAlert && (
        <Alert
          icon="check_circle"
          className="mb-1"
          onClose={() => setShowSavedAlert(false)}
          type="success"
          size="small"
        >
          {t('forms.savedNote')}
        </Alert>
      )}
      {showConfirmedAlert && (
        <Alert
          icon="check_circle"
          className="mb-1"
          onClose={() => setShowConfirmedAlert(false)}
          type="success"
          size="small"
        >
          {t('forms.confirmedNote')}
        </Alert>
      )}
      {showPublishedAlert && (
        <Alert
          icon="check_circle"
          className="mb-1"
          onClose={() => setShowPublishedAlert(false)}
          type="success"
          size="small"
        >
          {t('forms.publishedNote')}
        </Alert>
      )}

      {isEditActive && <DuplicateWarning duplicate={duplicateWarning} />}

      <Card>
        <Card.Content className="pb-0">
          <div className="card-main">
            <Heading element="h1">
              {form.formNumber
                ? `${form.formNumber}/${(form as { version?: number }).version ?? 1}`
                : t('forms.foreign_violation_form')}
            </Heading>
          </div>

          <form onSubmit={formik.handleSubmit}>
            <ForeignViolationFormFields
              formik={formik as never}
              readOnly={!isEditActive}
              isDesktop={isDesktop}
              orgOptions={orgOptions}
              structureUnits={structureUnits}
              companySearchError={companySearchError}
              setCompanySearchError={setCompanySearchError}
              vehicleSearchError={vehicleSearchError}
              setVehicleSearchError={setVehicleSearchError}
              licenceCopyNumberError={licenceCopyNumberError}
              setLicenceCopyNumberError={setLicenceCopyNumberError}
              mtrLicenceCopyNumber={mtrLicenceCopyNumber}
              handleOrgChange={handleOrgChange}
              handleStructuralUnitChange={handleStructuralUnitChange}
              handleCompanyRegCodeSearch={handleCompanyRegCodeSearch}
              handleCompanyNameSearch={handleCompanyNameSearch}
              handleVehicleSearch={handleVehicleSearch}
              handleLicenceCopyNumberSearch={handleLicenceCopyNumberSearch}
              companyPickerResults={companyPickerResults}
              onCompanyPicked={onCompanyPicked}
              closeCompanyPicker={closeCompanyPicker}
              associatedPersons={associatedPersons}
              associatedPersonsLoading={associatedPersonsLoading}
              counties={counties}
              companyCitiesParishes={companyCitiesParishes}
              handleCompanyCountyChange={handleCompanyCountyChange}
              inspectionCitiesParishes={inspectionCitiesParishes}
              handleInspectionRegionChange={handleInspectionRegionChange}
              formType={FORM_TYPE.FOREIGN_VIOLATION}
              ncr={form.ncrSource}
              showAdminSection={canUseAdministrativeProcedure}
            />

            {id && (
              <FormVersionsTable
                formId={id}
                formType={FORM_TYPE.FOREIGN_VIOLATION}
                refreshKey={versionsRefreshKey}
              />
            )}
          </form>
        </Card.Content>
      </Card>

      <div className="page-actions">
        <div className="page-actions-buttons">
          <FormPrintButton
            endpoint="/v1/control-forms/foreign-violation-form/read/print"
            id={id}
          />
          {isEditActive ? (
            <>
              <Button
                type="button"
                visualType="secondary"
                onClick={() => {
                  formik.resetForm();
                  setIsEditActive(false);
                }}
              >
                {t('common.cancel')}
              </Button>
              <AsyncButton type="button" onClick={() => formik.submitForm()}>
                {t('common.save')}
              </AsyncButton>
              {canConfirm && (
                <AsyncButton type="button" onClick={() => triggerConfirm()}>
                  {t('common.confirm')}
                </AsyncButton>
              )}
              {isEditActive && canDelete && (
                <DeleteConfirmModal onDelete={handleDelete} />
              )}
            </>
          ) : (
            canEdit && (
              <>
                <Button
                  iconLeft="edit"
                  type="button"
                  visualType="secondary"
                  onClick={() => setIsEditActive(true)}
                >
                  {t('common.edit')}
                </Button>
                {canPublish && (
                  <AsyncButton type="button" onClick={() => triggerPublish()}>
                    {t('common.publish')}
                  </AsyncButton>
                )}
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
