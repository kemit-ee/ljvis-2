import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Heading, Text } from '@tedi-design-system/react/tedi';
import { useForeignViolationForm } from './useForeignViolationForm';
import { useAuth } from '../../../auth/AuthContext';
import { useMediaQuery } from '../../../../hooks/useMediaQuery';
import { BREAKPOINTS, FORM_TYPE } from '../../../../constants/constants';
import { DuplicateWarning } from '../../components/ForeignViolationForm/DuplicateWarning';
import { ForeignViolationFormFields } from '../../components/ForeignViolationForm/ForeignViolationFormFields';
import { AsyncButton } from '../../../../shared/components/AsyncButton.tsx';
import { FormPrintButton } from '../../components/FormPrintButton/FormPrintButton';
import { useClassifierScopeActive } from '../../../classifiers/ClassifierProvider';

export function ForeignViolationFormCreatePage() {
  useClassifierScopeActive(true); // ADR-011
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const forbidden = !hasPermission('foreign_violation_form.write');
  const isDesktop = useMediaQuery(BREAKPOINTS.DESKTOP);

  const handleSaved = (id?: string) => {
    window.scrollTo(0, 0);
    navigate(`/control-forms/foreign-violation/${id}`, {
      state: { justCreated: true },
    });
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
    counties,
    companyCitiesParishes,
    handleCompanyCountyChange,
    inspectionCitiesParishes,
    handleInspectionRegionChange,
  } = useForeignViolationForm(undefined, handleSaved);

  if (forbidden) return <Text>{t('common.forbidden')}</Text>;

  return (
    <div>
      <form onSubmit={formik.handleSubmit}>
        <DuplicateWarning duplicate={duplicateWarning} />
        <Card>
          <Card.Content className="pb-0">
            <div className="card-main">
              <Heading element="h1">
                {t('forms.foreign_violation_form')}
              </Heading>
            </div>

            <ForeignViolationFormFields
              formik={formik as never}
              readOnly={false}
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
            />
          </Card.Content>
        </Card>

        <div className="page-actions">
          <div className="page-actions-buttons">
            <FormPrintButton endpoint="/v1/control-forms/foreign-violation-form/read/print" />

            <AsyncButton type="button" onClick={() => formik.submitForm()}>
              {t('common.save')}
            </AsyncButton>
          </div>
        </div>
      </form>
    </div>
  );
}
