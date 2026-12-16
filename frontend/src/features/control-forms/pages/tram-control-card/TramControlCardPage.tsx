import { AdministrativeProcedureCard } from '../../components/AdministrativeProcedureCard/AdministrativeProcedureCard';
import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, Text, Alert, Card } from '@tedi-design-system/react/tedi';
import { useTramControlCard } from './useTramControlCard';
import { useTramControlCardDetail } from './useTramControlCardDetail';
import { useAuth } from '../../../auth/AuthContext';
import { useMediaQuery } from '../../../../hooks/useMediaQuery';
import { useIsAdmin } from '../../../../hooks/useIsAdmin';
import { BREAKPOINTS } from '../../../../constants/constants';
import { getTramFormSnapshot, deleteTramForm } from '../../api';
import type { TramControlCard, Driver } from '../../types';
import { CompoundFormEditCard } from '../../components/CompoundForm/CompoundFormEditCard';
import { CompoundFormViewCard } from '../../components/CompoundForm/CompoundFormViewCard';
import { DriveRestFormFields } from '../../components/DriveRestForm/DriveRestFormFields';
import { EtoimikQueryCard } from '../../components/EtoimikQueryCard/EtoimikQueryCard';
import { ValidPenaltiesCard } from '../../components/ValidPenaltiesCard/ValidPenaltiesCard';
import { DeleteConfirmModal } from '../../../../shared/components/DeleteConfirmModal';
import { AsyncButton } from '../../../../shared/components/AsyncButton';
import { FormNotFoundView } from '../../../../shared/components/FormNotFoundView';
import { FormVersionsTable } from '../../components/FormVersionsTable/FormVersionsTable.tsx';
import { FormPrintButton } from '../../components/FormPrintButton/FormPrintButton.tsx';
import { NotifyCarrierCheckbox } from '../../components/shared/NotifyCarrierCheckbox';
import { RequestCarrierNotification } from '../../components/shared/RequestCarrierNotification';
import { NcrBuildModal } from '../../../erru/components/Ncr/NcrBuildModal';
import { canManuallyPublish, PUNISHMENT_REGISTER_PERMISSION } from '../../proceedingOutcome';
import { useClassifierScopeActive } from '../../../classifiers/ClassifierProvider';

const FORM_TYPE = 'tram-card';

/**
 * Transpordiameti (TRAM) kontrollkaart — ADR-002: üks olem, üks elutsükkel.
 * Serves:
 *   /control-forms/tram-control-card/:id
 *   /control-forms/tram-control-card/:id/:snapshotId
 */
export function TramControlCardPage() {
  const { id, snapshotId } = useParams<{
    id: string;
    snapshotId?: string;
  }>();

  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { hasPermission, hasAnyPermission } = useAuth();
  const isDesktop = useMediaQuery(BREAKPOINTS.DESKTOP);
  const isAdmin = useIsAdmin();

  const forbidden = !(
    hasPermission('tram_driver_form.read') ||
    hasPermission('tram_driver_form.write')
  );

  const [isEditActive, setIsEditActive] = useState(false);
  // ADR-011: klassifikaatori vormipiirang kehtib ainult muutmisrežiimis
  useClassifierScopeActive(isEditActive);
  const [showSavedAlert, setShowSavedAlert] = useState(
    !!(location.state as { justCreated?: boolean })?.justCreated,
  );
  const [showConfirmedAlert, setShowConfirmedAlert] = useState(false);
  const [showPublishedAlert, setShowPublishedAlert] = useState(false);
  const [versionsRefreshKey, setVersionsRefreshKey] = useState(0);
  const [notifyCarrier, setNotifyCarrier] = useState(false);
  const [ncrModalOpen, setNcrModalOpen] = useState(false);

  const { form, loading, refetch } = useTramControlCardDetail(
    snapshotId ? undefined : id,
  );
  const [snapshot, setSnapshot] = useState<TramControlCard | null>(null);
  const [snapshotLoading, setSnapshotLoading] = useState(!!snapshotId);

  useEffect(() => {
    if (!snapshotId || !id) return;
    setSnapshotLoading(true);
    getTramFormSnapshot(snapshotId, id)
      .then((res) =>
        setSnapshot(
          (Array.isArray(res) ? res[0] : res) as TramControlCard | null,
        ),
      )
      .catch(console.error)
      .finally(() => setSnapshotLoading(false));
  }, [snapshotId, id]);

  useEffect(() => {
    if (form?.status === 'saved' && hasPermission('tram_driver_form.write')) {
      setIsEditActive(true);
    }
  }, [form?.status, hasPermission]);

  const handleSaved = () => {
    window.scrollTo(0, 0);
    setShowSavedAlert(true);
    setShowConfirmedAlert(false);
    setShowPublishedAlert(false);
    setVersionsRefreshKey((k) => k + 1);
    refetch();
  };

  const handleConfirmed = () => {
    setIsEditActive(false);
    setShowSavedAlert(false);
    setShowConfirmedAlert(true);
    setShowPublishedAlert(false);
    setVersionsRefreshKey((k) => k + 1);
    refetch();
  };

  const handlePublished = () => {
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
    roads,
    trailerCategories,
    vehicleCategories,
    counties,
    citiesParishes,
    handleCountyChange,
    companyCitiesParishes,
    handleCompanyCountyChange,
    handleOrgChange,
    handleStructuralUnitChange,
    companySearchError,
    setCompanySearchError,
    vehicleSearchError,
    setVehicleSearchError,
    trailerSearchError,
    setTrailerSearchError,
    mtrSearchError,
    setMtrSearchError,
    driverSearchError,
    setDriverSearchError,
    driverSearchNotFound,
    setDriverSearchNotFound,
    driverSearchLoading,
    handleCompanySearch,
    handleCompanyNameSearch,
    companyPickerResults,
    onCompanyPicked,
    closeCompanyPicker,
    handleVehicleSearch,
    handleTrailerSearch,
    handleMtrSearch,
    handleDriverPersonSearch,
    triggerConfirm,
    triggerPublish,
    cargoCabotageViolations,
    passengerCabotageViolations,
    transportClassItems,
    docRightChecks,
    docRightOtherDocs,
    tachographTypes,
    drivingViolations,
    massDimensions,
  } = useTramControlCard(
    (snapshot ?? form) ?? undefined,
    handleSaved,
    handleConfirmed,
    () => {
      setVersionsRefreshKey((k) => k + 1);
      refetch();
    },
    handlePublished,
  );

  // "Lisa NCR vorm" (LJVIS2-64 §4.1 eeltäitmine) — Euroopa Liidu vedaja
  // kontrollimisel avastatud MSI/VSI/SI rikkumise korral saab kontrollkaardilt
  // eeltäidetud NCR teate luua, samamoodi nagu PPA sõidu- ja puhkeaja kaardil.
  const canBuildNcr = hasAnyPermission(['ncr.create']) && !!form?.id;

  const handleDelete = async () => {
    if (!id || !form) return;
    try {
      await deleteTramForm(id, form.status ?? '');
      navigate('/');
    } catch (e) {
      console.error('Delete failed', e);
    }
  };

  if (forbidden) return <Text>{t('common.forbidden')}</Text>;

  const status = form?.status;
  const canDelete =
    hasPermission('control_form.delete') && status !== 'deleted';
  const canEditLocked =
    isAdmin && (status === 'confirmed' || status === 'published');
  const canConfirm =
    hasPermission('tram_driver_form.write') && status === 'saved';
  const canPublish =
    hasPermission('tram_driver_form.write') &&
    status === 'confirmed' &&
    canManuallyPublish(formik.values, hasPermission(PUNISHMENT_REGISTER_PERMISSION));

  const sharedProps = {
    isDesktop,
    orgOptions,
    structureUnits,
    roads,
    trailerCategories,
    vehicleCategories,
    counties,
    citiesParishes: citiesParishes as { id: number; name: string }[],
    companyCitiesParishes: companyCitiesParishes as {
      id: number;
      name: string;
    }[],
  };

  const editCardProps = {
    formik: formik as never,
    ...sharedProps,
    canConfirm: false,
    canDelete,
    companySearchError,
    setCompanySearchError,
    vehicleSearchError,
    setVehicleSearchError,
    trailerSearchError,
    setTrailerSearchError,
    mtrSearchError,
    setMtrSearchError,
    driverSearchError,
    setDriverSearchError,
    driverSearchNotFound,
    setDriverSearchNotFound,
    driverSearchLoading,
    handleDriverPersonSearch,
    authority: 'TRAM' as const,
    handleOrgChange,
    handleStructuralUnitChange,
    handleCountyChange,
    handleCompanyCountyChange,
    handleCompanySearch,
    handleCompanyNameSearch,
    companyPickerResults,
    onCompanyPicked,
    closeCompanyPicker,
    handleVehicleSearch,
    handleTrailerSearch,
    handleMtrSearch,
    onCancel: () => {
      formik.resetForm();
      setIsEditActive(false);
    },
    onConfirm: () => {},
    onDelete: handleDelete,
    formType: FORM_TYPE,
    versionsRefreshKey,
  };

  // ── Snapshot view ────────────────────────────────────────────────
  if (snapshotId) {
    if (snapshotLoading) return <Text>{t('common.loading')}</Text>;
    if (!snapshot)
      return <FormNotFoundView title={t('forms.tram_control_card_form')} />;
    return (
      <div>
        <CompoundFormViewCard
          form={snapshot}
          {...sharedProps}
          canEdit={false}
          onEdit={() => {}}
          isSnapshot
          formType={FORM_TYPE}
          printEndpoint="/v1/control-forms/tram-card/read/print"
          snapshotId={snapshotId}
        />
        <Card>
          <Card.Content className="pb-0">
            <DriveRestFormFields
              type="driver"
              authority="TRAM"
              formik={formik as never}
              isDesktop={isDesktop}
              hideDriveRestExtras
              filesFormType="tram-card"
              filesFormNumber={form?.formNumber ?? snapshot?.formNumber ?? ''}
              readOnly
              transportClassItems={transportClassItems}
              cargoCabotageViolations={cargoCabotageViolations}
              passengerCabotageViolations={passengerCabotageViolations}
              docRightChecks={docRightChecks}
              docRightOtherDocs={docRightOtherDocs}
              tachographTypes={tachographTypes}
              drivingViolations={drivingViolations}
              massDimensions={massDimensions}
            />
            {id && (
              <FormVersionsTable
                formId={id}
                formType={FORM_TYPE}
                refreshKey={versionsRefreshKey}
              />
            )}
          </Card.Content>
        </Card>
      </div>
    );
  }

  if (loading) return <Text>{t('common.loading')}</Text>;
  if (!form)
    return <FormNotFoundView title={t('forms.tram_control_card_form')} />;

  const drivers: Driver[] = Array.isArray(form?.drivers)
    ? (form.drivers as Driver[])
    : typeof form?.drivers === 'string'
      ? (JSON.parse(form.drivers) as Driver[])
      : [];
  const etoimikReferenceOptions = form?.proceedingReferenceNumber
    ? [
        {
          label: `${form.formNumber ?? ''} — ${form.proceedingReferenceNumber}`,
          value: form.proceedingReferenceNumber,
          proceedingType: form.proceedingType,
        },
      ]
    : [];

  const alerts = (
    <>
      {showSavedAlert && !showConfirmedAlert && !showPublishedAlert && (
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
      {formik.submitCount > 0 && !formik.isValid && !formik.isSubmitting && (
        <Alert icon="error" className="mb-1" type="danger" size="small">
          {t('forms.validationErrorNote')}
        </Alert>
      )}
    </>
  );

  const showEdit = isEditActive;

  return (
    <div>
      {alerts}

      {/* E-toimiku päringu kaart on ainult karistusregistri õigusega kasutajale. */}
      {form && id && drivers.length > 0 && hasPermission(PUNISHMENT_REGISTER_PERMISSION) && (
        <ValidPenaltiesCard
          drivers={drivers}
          company={{ name: form.companyName, regCode: form.companyRegCode, countryCode: form.companyCountryCode }}
          sourceType="tram_control_card" sourceRecordId={id} />
      )}
      {form && id && drivers.length > 0 && hasPermission(PUNISHMENT_REGISTER_PERMISSION) && (
        <EtoimikQueryCard
          drivers={drivers}
          referenceNumberOptions={etoimikReferenceOptions}
          compoundFormKey={Number(id)}
        />
      )}

      {showEdit ? (
        <>
          <CompoundFormEditCard
            {...editCardProps}
            printEndpoint="/v1/control-forms/tram-card/read/print"
          />
          <Card>
            <Card.Content className="pb-0">
              <DriveRestFormFields
                type="driver"
                authority="TRAM"
                formik={formik as never}
                isDesktop={isDesktop}
                hideDriveRestExtras
                filesFormType="tram-card"
                filesFormNumber={form?.formNumber ?? snapshot?.formNumber ?? ''}
                readOnly={false}
                transportClassItems={transportClassItems}
                cargoCabotageViolations={cargoCabotageViolations}
                passengerCabotageViolations={passengerCabotageViolations}
                docRightChecks={docRightChecks}
                docRightOtherDocs={docRightOtherDocs}
                tachographTypes={tachographTypes}
                drivingViolations={drivingViolations}
                massDimensions={massDimensions}
              />
              {id && (
                <FormVersionsTable
                  formId={id}
                  formType={FORM_TYPE}
                  refreshKey={versionsRefreshKey}
                />
              )}
            </Card.Content>
          </Card>
        </>
      ) : (
        <>
          <Card>
            <Card.Content className="pb-0">
              <CompoundFormViewCard
                form={form!}
                {...sharedProps}
                canEdit={canEditLocked}
                onEdit={() => setIsEditActive(true)}
                formType={FORM_TYPE}
                versionsRefreshKey={versionsRefreshKey}
                printEndpoint="/v1/control-forms/tram-card/read/print"
              />
              <DriveRestFormFields
                type="driver"
                authority="TRAM"
                formik={formik as never}
                isDesktop={isDesktop}
                hideDriveRestExtras
                filesFormType="tram-card"
                filesFormNumber={form?.formNumber ?? snapshot?.formNumber ?? ''}
                readOnly
                transportClassItems={transportClassItems}
                cargoCabotageViolations={cargoCabotageViolations}
                passengerCabotageViolations={passengerCabotageViolations}
                docRightChecks={docRightChecks}
                docRightOtherDocs={docRightOtherDocs}
                tachographTypes={tachographTypes}
                drivingViolations={drivingViolations}
                massDimensions={massDimensions}
              />
              {id && (
                <FormVersionsTable
                  formId={id}
                  formType={FORM_TYPE}
                  refreshKey={versionsRefreshKey}
                />
              )}
            </Card.Content>
          </Card>
        </>
      )}

      {!snapshotId && (
        <AdministrativeProcedureCard
          formType="tram-card"
          formKey={id}
          reloadAfterSave={!showEdit}
        />
      )}

      <div className="page-actions mt-1">
        <div className="page-actions-buttons">
          <FormPrintButton
            endpoint="/v1/control-forms/tram-card/read/print"
            id={id}
          />
          {canBuildNcr && (
            <Button
              type="button"
              visualType="secondary"
              onClick={() => setNcrModalOpen(true)}
            >
              {t('erru.ncr.buildModal.button')}
            </Button>
          )}
          {showEdit && (
            <RequestCarrierNotification
              formType="tram_control_card"
              id={id}
              status={status}
            />
          )}
          {showEdit ? (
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
              <AsyncButton
                type="button"
                onClick={() => formik.handleSubmit()}
              >
                {t('common.save')}
              </AsyncButton>
              {canConfirm && (
                <>
                  <NotifyCarrierCheckbox
                    checked={notifyCarrier}
                    onChange={setNotifyCarrier}
                  />
                  <AsyncButton
                    type="button"
                    onClick={() => triggerConfirm(notifyCarrier)}
                  >
                    {t('common.confirm')}
                  </AsyncButton>
                </>
              )}
            </>
          ) : (
            <>
              {canEditLocked && (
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
                <AsyncButton type="button" onClick={() => triggerPublish()}>
                  {t('common.publish')}
                </AsyncButton>
              )}
            </>
          )}
          {canDelete && (
            <DeleteConfirmModal onDelete={handleDelete} />
          )}
        </div>
      </div>
      {canBuildNcr && form?.id && (
        <NcrBuildModal
          spFormKey={form.id}
          spFormType="tram"
          initialNcrTo={form.vehicleCountryCode}
          initialOriginatingAuthority={form.inspectorOrganisationId}
          open={ncrModalOpen}
          onClose={() => setNcrModalOpen(false)}
        />
      )}
    </div>
  );
}
