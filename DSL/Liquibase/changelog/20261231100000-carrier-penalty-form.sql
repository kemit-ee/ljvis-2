-- liquibase formatted sql
-- changeset ljvis:20261231100000 ignore:true splitStatements:false
--
-- Vedaja, veokorraldusjuhi ja tegevjuhi karistamise vorm. Iseseisev vorm: üks karistatav ja
-- üks menetlus vormi kohta, seos koondkontrollkaardiga on valikuline. INSERT-only snapshot-tabel
-- nagu teised forms.* vormid.

CREATE SEQUENCE forms.seq_carrier_penalty_form_key;

CREATE TABLE forms.carrier_penalty_form (
    id                            BIGSERIAL NOT NULL,
    carrier_penalty_form_key      BIGINT NOT NULL,
    form_number                   VARCHAR(20) NOT NULL,
    version                       INTEGER NOT NULL DEFAULT 1,
    revision                      BIGINT NOT NULL,
    status                        VARCHAR(50) NOT NULL,
    subject_type                  VARCHAR(30) NOT NULL,
    punished_person_id_code       VARCHAR(20),
    punished_person_first_name    VARCHAR(100),
    punished_person_last_name     VARCHAR(100),
    punished_person_birth_date    DATE,
    company_name                  VARCHAR(300) NOT NULL,
    company_reg_code              VARCHAR(20) NOT NULL,
    company_country_code          VARCHAR(2),
    company_address               VARCHAR(500),
    company_licence_number        VARCHAR(50),
    compound_form_key             BIGINT,
    compound_form_number          VARCHAR(50),
    control_date                  DATE,
    vehicle_reg_nr                VARCHAR(20),
    violation_start_date          DATE,
    violation_end_date            DATE,
    violations_561_2006           JSONB NOT NULL DEFAULT '[]',
    violations_165_2014           JSONB NOT NULL DEFAULT '[]',
    violations_2002_15            JSONB NOT NULL DEFAULT '[]',
    violations_593_2008           JSONB NOT NULL DEFAULT '[]',
    violations_2020_1057          JSONB NOT NULL DEFAULT '[]',
    proceeding_type               VARCHAR(20),
    proceeding_reference_number   VARCHAR(50),
    proceeding_start_date         DATE,
    proceeding_officer_name       VARCHAR(200),
    proceeding_unit               VARCHAR(200),
    enforcement_decision          TEXT,
    proceeding_closure_basis      TEXT,
    notes                         TEXT,
    created_at                    TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_by                    VARCHAR(100) NOT NULL DEFAULT 'system',
    CONSTRAINT pk_carrier_penalty_form PRIMARY KEY (id),
    CONSTRAINT chk_carrier_penalty_form_status CHECK (status IN ('saved', 'confirmed', 'published', 'deleted')),
    CONSTRAINT chk_carrier_penalty_form_subject_type CHECK (subject_type IN ('legal_person', 'transport_manager', 'executive')),
    CONSTRAINT chk_carrier_penalty_form_proceeding_type CHECK (proceeding_type IN ('KIIR', 'YLD')),
    CONSTRAINT chk_carrier_penalty_form_violation_dates CHECK (violation_end_date >= violation_start_date)
);

COMMENT ON TABLE forms.carrier_penalty_form IS 'Vedaja, veokorraldusjuhi ja tegevjuhi karistamise vorm. INSERT-only snapshot: iga muudatus lisab täieliku uue rea, kehtiv seis on vormivõtme uusim rida (created_at DESC).';
COMMENT ON COLUMN forms.carrier_penalty_form.id IS 'Rea füüsiline primaarvõti.';
COMMENT ON COLUMN forms.carrier_penalty_form.carrier_penalty_form_key IS 'Vormi püsiv võti (jada forms.seq_carrier_penalty_form_key). Kõigil ühe vormi ridadel sama, ei ole unikaalne.';
COMMENT ON COLUMN forms.carrier_penalty_form.form_number IS 'Vormi number kujul vk-AAAA-NNNNN. Kasutajale näidatakse koos versiooniga: vk-AAAA-NNNNN/V.';
COMMENT ON COLUMN forms.carrier_penalty_form.version IS 'Kasutajale nähtav versioon (/V). Tõuseb ainult lukustatud vormi uuesti salvestamisel.';
COMMENT ON COLUMN forms.carrier_penalty_form.revision IS 'Monotoonne rea järjekorranumber vormivõtme sees (1, 2, 3 ...). Optimistliku luku alus.';
COMMENT ON COLUMN forms.carrier_penalty_form.status IS 'Olek: saved, confirmed, published või deleted.';
COMMENT ON COLUMN forms.carrier_penalty_form.subject_type IS 'Karistatava liik: legal_person (juriidiline isik), transport_manager (veokorraldusjuht) või executive (tegevjuht).';
COMMENT ON COLUMN forms.carrier_penalty_form.punished_person_id_code IS 'Karistatud füüsilise isiku isikukood; tühi juriidilise isiku vormil.';
COMMENT ON COLUMN forms.carrier_penalty_form.punished_person_first_name IS 'Karistatud füüsilise isiku eesnimi; tühi juriidilise isiku vormil.';
COMMENT ON COLUMN forms.carrier_penalty_form.punished_person_last_name IS 'Karistatud füüsilise isiku perekonnanimi; tühi juriidilise isiku vormil.';
COMMENT ON COLUMN forms.carrier_penalty_form.punished_person_birth_date IS 'Karistatud füüsilise isiku sünniaeg (vajalik, kui isikukoodi ei ole); tühi juriidilise isiku vormil.';
COMMENT ON COLUMN forms.carrier_penalty_form.company_name IS 'Vedaja nimi. Juriidilise isiku vormil on vedaja ise karistatav.';
COMMENT ON COLUMN forms.carrier_penalty_form.company_reg_code IS 'Vedaja registrikood.';
COMMENT ON COLUMN forms.carrier_penalty_form.company_country_code IS 'Vedaja riik (COUNTRY klassifikaatori kahetäheline kood).';
COMMENT ON COLUMN forms.carrier_penalty_form.company_address IS 'Vedaja aadress ühe tekstina.';
COMMENT ON COLUMN forms.carrier_penalty_form.company_licence_number IS 'Tegevusloa või selle ärakirja number.';
COMMENT ON COLUMN forms.carrier_penalty_form.compound_form_key IS 'Seotud koondkontrollkaardi võti (forms.compound_form.compound_form_key). Valikuline.';
COMMENT ON COLUMN forms.carrier_penalty_form.compound_form_number IS 'Seotud koondkontrollkaardi number salvestamise hetkel.';
COMMENT ON COLUMN forms.carrier_penalty_form.control_date IS 'Seotud kontrolli kuupäev.';
COMMENT ON COLUMN forms.carrier_penalty_form.vehicle_reg_nr IS 'Seotud kontrollis kontrollitud sõiduki registreerimismärk.';
COMMENT ON COLUMN forms.carrier_penalty_form.violation_start_date IS 'Rikkumise kuupäev või ajavahemiku algus.';
COMMENT ON COLUMN forms.carrier_penalty_form.violation_end_date IS 'Rikkumise ajavahemiku lõpp; tühi, kui rikkumine on ühel päeval.';
COMMENT ON COLUMN forms.carrier_penalty_form.violations_561_2006 IS 'Rikkumised: [{"violationCode":...,"severityCode":...,"isDetected":"true"}]. Sama kuju nagu forms.sp_driver_form.violations_561_2006.';
COMMENT ON COLUMN forms.carrier_penalty_form.violations_165_2014 IS 'Rikkumised: [{"violationCode":...,"severityCode":...,"isDetected":"true"}]. Sama kuju nagu forms.sp_driver_form.violations_165_2014.';
COMMENT ON COLUMN forms.carrier_penalty_form.violations_2002_15 IS 'Rikkumised: [{"violationCode":...,"severityCode":...,"isDetected":"true"}]. Sama kuju nagu forms.sp_driver_form.violations_2002_15.';
COMMENT ON COLUMN forms.carrier_penalty_form.violations_593_2008 IS 'Rikkumised: [{"violationCode":...,"severityCode":...,"isDetected":"true"}]. Sama kuju nagu forms.sp_driver_form.violations_593_2008.';
COMMENT ON COLUMN forms.carrier_penalty_form.violations_2020_1057 IS 'Rikkumised: [{"violationCode":...,"severityCode":...,"isDetected":"true"}]. Sama kuju nagu forms.sp_driver_form.violations_2020_1057.';
COMMENT ON COLUMN forms.carrier_penalty_form.proceeding_type IS 'Menetluse liik: KIIR (väärteo kiirmenetlus) või YLD (väärteo üldmenetlus).';
COMMENT ON COLUMN forms.carrier_penalty_form.proceeding_reference_number IS 'Kiirmenetluse viitenumber või üldmenetluse väärteoasja number.';
COMMENT ON COLUMN forms.carrier_penalty_form.proceeding_start_date IS 'Menetluse alustamise kuupäev; töölaua menetlustähtaja algus.';
COMMENT ON COLUMN forms.carrier_penalty_form.proceeding_officer_name IS 'Menetleja nimi.';
COMMENT ON COLUMN forms.carrier_penalty_form.proceeding_unit IS 'Menetleja üksus.';
COMMENT ON COLUMN forms.carrier_penalty_form.notes IS 'Märkused.';
COMMENT ON COLUMN forms.carrier_penalty_form.enforcement_decision IS 'Jõustunud otsus. Kirjutab e-toimiku automaatne päring või karistusregistri õigusega kasutaja.';
COMMENT ON COLUMN forms.carrier_penalty_form.proceeding_closure_basis IS 'Menetluse lõpetamise alus. Kirjutab e-toimiku automaatne päring või karistusregistri õigusega kasutaja.';
COMMENT ON COLUMN forms.carrier_penalty_form.created_at IS 'Rea lisamise aeg; uusim rida on vormi kehtiv seis.';
COMMENT ON COLUMN forms.carrier_penalty_form.created_by IS 'Rea lisaja isikukood või süsteemi tunnus.';

CREATE INDEX idx_cpf_key_ts            ON forms.carrier_penalty_form (carrier_penalty_form_key, created_at DESC);
CREATE UNIQUE INDEX uq_carrier_penalty_form_key_revision ON forms.carrier_penalty_form (carrier_penalty_form_key, revision);
CREATE INDEX idx_cpf_form_number       ON forms.carrier_penalty_form (form_number);
CREATE INDEX idx_cpf_company_reg_code  ON forms.carrier_penalty_form (company_reg_code);
CREATE INDEX idx_cpf_punished_person   ON forms.carrier_penalty_form (punished_person_id_code);
CREATE INDEX idx_cpf_compound_form_key ON forms.carrier_penalty_form (compound_form_key);

CREATE FUNCTION forms.set_carrier_penalty_form_revision() RETURNS trigger
LANGUAGE plpgsql AS $fn$
BEGIN
    IF NEW.revision IS NULL THEN
        SELECT COALESCE(MAX(x.revision), 0) + 1 INTO NEW.revision
        FROM forms.carrier_penalty_form x
        WHERE x.carrier_penalty_form_key = NEW.carrier_penalty_form_key;
    END IF;
    RETURN NEW;
END
$fn$;

CREATE TRIGGER trg_carrier_penalty_form_revision BEFORE INSERT ON forms.carrier_penalty_form
    FOR EACH ROW EXECUTE FUNCTION forms.set_carrier_penalty_form_revision();
