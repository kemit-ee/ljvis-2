import { useMemo, useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Text,
  Search,
  Card,
  Separator,
  Heading,
  Checkbox,
} from '@tedi-design-system/react/tedi';
import type { ClassifierEntry } from '../../../../classifiers/types';
import type { CheckEntry, DocumentCheck, Violation } from '../../../types.ts';
import { MassDimensionModal } from '../CheckModal/MassDimensionModal';
import { DocCheckModal } from '../CheckModal/DocCheckModal';
import { DrivingViolationModal } from '../CheckModal/DrivingViolationModal';
import { getLevel3Text, isSeverityLabel } from '../level3Label';
import styles from './ModalResultSection.module.css';

interface ViolationEntry {
  violationCode: string;
  severityCode: string;
  isDetected: string;
}

// Ühenduse tegevusloa dokumendi/õiguse kontrolli level-2 kirjete nähtavus
// veoliigi järgi. Sünkroonis DriveRestFormFields.DOC_RIGHT_TRANSPORT_VISIBILITY-ga.
const MAX_SEARCH_HITS = 5;

const DOC_RIGHT_TRANSPORT_VISIBILITY: Record<
  string,
  'PASSENGER' | 'CARGO' | 'BOTH'
> = {
  TEGEVUSLUBA_01: 'PASSENGER',
  TEGEVUSLUBA_02: 'CARGO',
  TEGEVUSLOA_ARAKIRI_01: 'PASSENGER',
  TEGEVUSLOA_ARAKIRI_02: 'CARGO',
  TEGEVUSLOA_ARAKIRI_03: 'BOTH',
};

interface Props {
  checks: ClassifierEntry[];
  type: 'docCheck' | 'drivingViolation' | 'massDimension';
  transportType?: string;
  setFieldValue?: (field: string, value: unknown) => void;
  fieldName?: string;
  readOnly?: boolean;
  initialDocumentChecks?: DocumentCheck[];
  initialEntries?: CheckEntry[];
  initialViolations?: Record<string, Violation[]>;
  /** type: 'drivingViolation' only. Restricts which of the 5 directive
   *  violation fields this instance owns — both which fields get read from
   *  `initialViolations` on mount and which get cleared to [] when this
   *  instance's own `entries` no longer cover them. Defaults to all 5 (the
   *  combined "Sõidu- ja puhkeaja nõuete täitmine" picker). Required when a
   *  `checks` subtree covers only some directives (e.g. a dedicated Rooma I
   *  or autojuhi lähetamise accordion) — without it, this instance would
   *  wipe out the OTHER directives' already-saved violations on every
   *  render, since they never appear in its own (deliberately narrow) `checks`. */
  scopedFields?: string[];
  /** Suppresses the internal "Sõidu- ja puhkeaja nõuete rikkumised" heading —
   *  for an accordion (Rooma I, autojuhi lähetamine) whose own
   *  AccordionItemHeader title already names the violation category, this
   *  generic inner heading is wrong/redundant. */
  hideTitle?: boolean;
  /** type: 'drivingViolation' only. When the `checks` subtree is exactly one
   *  level1 > level2 > level3 (e.g. Rooma I, which has a single violation),
   *  skip the whole add-button/dropdown/modal machinery and render that one
   *  violation directly as a checkbox with its ERRU code visible. */
  singleCheckbox?: boolean;
}

export function ModalResultSection({ checks, type, transportType, setFieldValue, fieldName, readOnly, initialDocumentChecks, initialEntries: initialEntriesProp, initialViolations, scopedFields, hideTitle, singleCheckbox }: Props) {
  const { t } = useTranslation();

  const isL2VisibleForTransport = (code: string) => {
    const v = DOC_RIGHT_TRANSPORT_VISIBILITY[code];
    if (!v || v === 'BOTH') return true;
    return v === 'CARGO'
      ? transportType === 'Veosevedu'
      : transportType === 'Sõitjatevedu';
  };

  const level1Items = useMemo(
    () => checks.filter((v) => !v.parentKey),
    [checks],
  );
  const level2Items = useMemo(
    () =>
      checks.filter(
        (v) =>
          v.parentKey &&
          level1Items.some((l1) => l1.classifierValueKey === v.parentKey) &&
          isL2VisibleForTransport(v.code),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [checks, level1Items, transportType],
  );
  const level3Items = useMemo(() => {
    if (type === 'massDimension') return [];
    return checks.filter(
      (v) =>
        v.parentKey &&
        level2Items.some((l2) => l2.classifierValueKey === v.parentKey),
    );
  }, [checks, level2Items, type]);

  // Aegunud (isValid === false) rikkumisi ei saa uuesti valida, aga need jäävad
  // nimekirja nime otsinguks (`level*Items`), et varem salvestatud rikkumine
  // kuvaks oma nime ka vaaterežiimis ja pärast rea aegumist.
  const selectableLevel1 = useMemo(
    () =>
      type === 'drivingViolation'
        ? level1Items.filter((v) => v.isValid !== false)
        : level1Items,
    [level1Items, type],
  );
  const selectableLevel2 = useMemo(
    () =>
      type === 'drivingViolation'
        ? level2Items.filter(
            (v) =>
              v.isValid !== false &&
              selectableLevel1.some((l1) => l1.classifierValueKey === v.parentKey),
          )
        : level2Items,
    [level2Items, selectableLevel1, type],
  );
  const selectableLevel3 = useMemo(
    () =>
      type === 'drivingViolation'
        ? level3Items.filter(
            (v) =>
              v.isValid !== false &&
              selectableLevel2.some((l2) => l2.classifierValueKey === v.parentKey),
          )
        : level3Items,
    [level3Items, selectableLevel2, type],
  );

  const initialEntries = useMemo<CheckEntry[]>(() => {
    if (type === 'massDimension') {
      return (initialEntriesProp ?? []) as CheckEntry[];
    }
    if (type === 'drivingViolation' && initialViolations) {
      const directiveToFieldMap: Record<string, string> = {
        '561/2006': 'violations5612006',
        '165/2014': 'violations1652014',
        '2002/15': 'violations200215',
        '593/2008': 'violations5932008',
        '2020/1057': 'violations20201057',
      };
      const entries: CheckEntry[] = [];
      Object.entries(directiveToFieldMap).forEach(([directive, field]) => {
        const violations = initialViolations[field] ?? [];
        violations.forEach((v) => {
          const l3 = level3Items.find((item) => item.code === v.violationCode);
          const l2 = l3 ? level2Items.find((item) => item.classifierValueKey === l3.parentKey) : undefined;
          const l1 = l2 ? level1Items.find((item) => item.classifierValueKey === l2.parentKey) : undefined;
          entries.push({
            level1Code: l1?.code ?? '',
            level1Name: l1?.name ?? '',
            level2Code: l2?.code ?? '',
            level2Name: l2?.name ?? '',
            level2Description: l2?.description ?? directive,
            level3Code: v.violationCode,
            level3Name: l3 ? getLevel3Text(l3) : v.violationCode,
            severity: l3?.description ?? v.severityCode,
            severityCode: v.severityCode,
            violationCode: v.violationCode,
            articleDirective: directive,
          });
        });
      });
      return entries;
    }
    if (type === 'docCheck' && initialDocumentChecks?.length) {
      return initialDocumentChecks.map((dc) => {
        const l2 = level2Items.find((v) => v.code === dc.documentCode);
        const l1 = l2 ? level1Items.find((v) => v.classifierValueKey === l2.parentKey) : undefined;
        const l3 = level3Items.find((v) => v.code === dc.violationCode);
        return {
          level1Code: l1?.code ?? '',
          level1Name: l1?.name ?? '',
          level2Code: dc.documentCode,
          level2Name: dc.documentName,
          level2Description: l2?.description ?? '',
          level3Code: dc.violationCode,
          level3Name: l3?.name ?? dc.severityCode,
          severity: l3?.description ?? '',
          documentCode: dc.documentCode,
          documentName: dc.documentName,
          severityCode: dc.severityCode,
          violationCode: dc.violationCode,
        };
      });
    }
    return [];
  }, [type, initialDocumentChecks, initialEntriesProp, initialViolations, level1Items, level2Items, level3Items]);

  const [entries, setEntries] = useState<CheckEntry[]>(initialEntries);

  useEffect(() => {
    if (initialEntries.length > 0) {
      setEntries(initialEntries);
    }
  }, [initialEntries.length]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedLevel1, setSelectedLevel1] =
    useState<ClassifierEntry | null>(null);
  const [selectedDirective, setSelectedDirective] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, position: 'bottom' as 'bottom' | 'top' });

  // Otsing vaatab 1. ja 2. tasemel nime, koodi ja kirjeldust (artikkel/paragrahv). 3. tasemel on
  // kirjeldus ja vahel ka nimi raskusaste (MI/SI/VSI), seega neid ei otsita ning koodi otsitakse
  // ainult numbrit sisaldava päringuga. Leitud alamkirjed näidatakse 1. taseme kirje all.
  const searchResult = useMemo(() => {
    const q = search.trim().toLowerCase();
    const hits = new Map<number, string[]>();
    if (!q) return { items: selectableLevel1, hits };
    const contains = (text?: string) => (text ?? '').toLowerCase().includes(q);
    const matches = (e: ClassifierEntry) => contains(e.name) || contains(e.code) || contains(e.description);
    const matchesL3 = (e: ClassifierEntry) =>
      (!isSeverityLabel(e.name) && contains(e.name)) || (/\d/.test(q) && contains(e.code));
    const addHit = (key: number, label: string) => hits.set(key, [...(hits.get(key) ?? []), label]);

    selectableLevel2.forEach((l2) => {
      if (l2.parentKey === null) return;
      const l3Hits = selectableLevel3.filter((l3) => l3.parentKey === l2.classifierValueKey && matchesL3(l3));
      l3Hits.forEach((l3) => addHit(l2.parentKey as number, `${l2.name} → ${getLevel3Text(l3)}`));
      if (l3Hits.length === 0 && matches(l2)) addHit(l2.parentKey, l2.name);
    });
    const items = selectableLevel1.filter((l1) => matches(l1) || hits.has(l1.classifierValueKey));
    return { items, hits };
  }, [search, selectableLevel1, selectableLevel2, selectableLevel3]);
  const filteredLevel1 = searchResult.items;

  const groupedLevel1 = useMemo(() => {
    if (type === 'docCheck') {
      return { '': filteredLevel1 };
    }
    const groups: Record<string, typeof level1Items> = {};
    filteredLevel1.forEach((l1) => {
      const description = l1.description || 'Muud';
      if (!groups[description]) {
        groups[description] = [];
      }
      groups[description].push(l1);
    });
    return groups;
  }, [filteredLevel1, type]);

  const handleConfirm = (newEntries: CheckEntry[]) => {
    setEntries((prev) => {
      const entriesWithDirective = newEntries.map((e) => ({
        ...e,
        articleDirective: selectedDirective,
      }));
      if (type === 'massDimension') {
        return [...entriesWithDirective];
      }
      const otherEntries = prev.filter(
        (e) => e.level1Code !== newEntries[0]?.level1Code,
      );
      return [...otherEntries, ...entriesWithDirective];
    });
    setSelectedLevel1(null);
    setSelectedDirective('');
    setDropdownOpen(false);
    setSearch('');
  };

  const handleRemoveEntry = (idx: number) => {
    setEntries((prev) => prev.filter((_, i) => i !== idx));
  };

  useEffect(() => {
    if (setFieldValue) {
      if (type === 'drivingViolation') {
        const directiveToFieldMap: Record<string, string> = {
          '561/2006': 'violations5612006',
          '165/2014': 'violations1652014',
          '2002/15': 'violations200215',
          '593/2008': 'violations5932008',
          '2020/1057': 'violations20201057',
        };

        const groupedViolations: Record<string, ViolationEntry[]> = {};
        entries.forEach((e) => {
          let fieldName: string | undefined;
          for (const [key, field] of Object.entries(directiveToFieldMap)) {
            if (e.articleDirective?.includes(key)) {
              fieldName = field;
              break;
            }
          }
          if (fieldName) {
            if (!groupedViolations[fieldName]) {
              groupedViolations[fieldName] = [];
            }
            groupedViolations[fieldName].push({
              violationCode: e.level3Code,
              severityCode: e.severity,
              isDetected: 'true',
            });
          }
        });

        Object.keys(groupedViolations).forEach((field) => {
          setFieldValue(field, groupedViolations[field]);
        });

        // Only clear fields THIS instance owns (scopedFields, when given) —
        // a dedicated Rooma I / autojuhi lähetamise accordion's `checks`
        // deliberately excludes the other directives, so their fields never
        // show up in `entries` here and must not be wiped to [] on render.
        (scopedFields ?? Object.values(directiveToFieldMap)).forEach((field) => {
          if (!groupedViolations[field]) {
            setFieldValue(field, []);
          }
        });
      } else if (fieldName) {
        setFieldValue(fieldName, entries);
      }
    }
  }, [entries, setFieldValue, fieldName, type, scopedFields]);

  const groupedEntries = useMemo(() => {
    const groups: Record<
      string,
      { name: string; description: string; entries: (CheckEntry & { idx: number })[] }
    > = {};
    entries.forEach((e, idx) => {
      if (!groups[e.level1Code]) {
        const level1Item = level1Items.find((l1) => l1.code === e.level1Code);
        groups[e.level1Code] = {
          name: e.level1Name,
          description: level1Item?.description || '',
          entries: []
        };
      }
      groups[e.level1Code].entries.push({ ...e, idx });
    });
    return groups;
  }, [entries, level1Items]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (dropdownOpen) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [dropdownOpen]);

  useEffect(() => {
    if (dropdownOpen && buttonRef.current) {
      setTimeout(() => {
        const rect = buttonRef.current?.getBoundingClientRect();
        if (rect) {
          const dropdownHeight = dropdownRef.current?.offsetHeight || 0;
          const dropdownWidth = dropdownRef.current?.offsetWidth || 0;
          const spaceBelow = window.innerHeight - rect.bottom;
          const positionBottom = spaceBelow >= dropdownHeight;
          const top = positionBottom ? rect.bottom + 4 : rect.top - dropdownHeight - 4;
          
          setDropdownPosition({
            top,
            left: rect.right - dropdownWidth,
            position: positionBottom ? 'bottom' : 'top',
          });
        }
      }, 0);
    }
  }, [dropdownOpen]);

  if (singleCheckbox && type === 'drivingViolation') {
    const l1 = selectableLevel1[0];
    const l2 = selectableLevel2[0];
    const l3 = selectableLevel3[0];
    if (!l1 || !l2 || !l3) return null;
    const checked = entries.some((e) => e.level3Code === l3.code);
    const toggle = () => {
      setEntries(
        checked
          ? []
          : [
              {
                level1Code: l1.code,
                level1Name: l1.name,
                level2Code: l2.code,
                level2Name: l2.name,
                level2Description: l2.description ?? '',
                level3Code: l3.code,
                level3Name: getLevel3Text(l3),
                severity: l3.description ?? '',
                articleDirective: l1.description ?? '',
              },
            ],
      );
    };
    return (
      <Checkbox
        id={`single-violation-${l3.code}`}
        name={`single-violation-${l3.code}`}
        value={l3.code}
        checked={checked}
        disabled={readOnly}
        onChange={toggle}
        label={
          <Text>
            <strong>{getLevel3Text(l3)}</strong>
            <Separator
              axis="vertical"
              color="secondary"
              display="inline"
              dotSize="small"
              element="span"
              spacing={0.3}
              variant="dot-only"
            />
            {l2.name}
          </Text>
        }
      />
    );
  }

  return (
    <div>
      <div className={`${styles.header}${hideTitle ? ` ${styles.headerFlexEnd}` : ''}`}>
        {!hideTitle && (
        <Heading element="h5" modifiers="bold">
          {type === 'docCheck'
            ? t(
                'forms.drive_rest.sectionTitle',
                'Dokumendi või õiguse kontroll',
              )
            : type === 'massDimension'
              ? t(
                  'forms.massDimension.sectionTitle',
                  'Andmed sõiduki massi ja mõõtmete kohta',
                )
              : t(
                  'forms.drive_rest.violationSectionTitle',
                  'Sõidu- ja puhkeaja nõuete rikkumised',
                )}
        </Heading>
        )}
        {!readOnly && (
        <div className="pos-relative">
          <Button
            ref={buttonRef}
            type="button"
            visualType="secondary"
            iconRight={type !== 'massDimension' ? 'keyboard_arrow_down' : undefined}
            onClick={() => {
              if (type === 'massDimension') {
                setSelectedLevel1(null);
                setIsModalOpen(true);
              } else {
                setDropdownOpen((v) => !v);
                setSearch('');
              }
            }}
          >
            {t('common.add')} {type !== 'massDimension'}
          </Button>
          {dropdownOpen &&
            createPortal(
              <div
                ref={dropdownRef}
                className={styles.dropdown}
                style={{
                  top: `${dropdownPosition.top}px`,
                  left: `${dropdownPosition.left}px`,
                  position: 'fixed',
                }}
              >
                <div className="mb-05">
                  <Search
                    id="doc-right-check-search"
                    value={search}
                    onChange={setSearch}
                    placeholder={t('common.search')}
                  />
                </div>
                {Object.entries(groupedLevel1).map(([description, items]) => (
                  <div key={description}>
                    {type !== 'docCheck' && description && (
                      <div className={styles.groupHeader}>{description}</div>
                    )}
                    {items.map((l1) => (
                      <button
                        key={l1.code}
                        type="button"
                        onClick={() => {
                          setSelectedLevel1(l1);
                          setSelectedDirective(description);
                          setDropdownOpen(false);
                          setSearch('');
                          setIsModalOpen(true);
                        }}
                        className={styles.dropdownButton}
                      >
                        {l1.name}
                        {searchResult.hits.get(l1.classifierValueKey)?.slice(0, MAX_SEARCH_HITS).map((hit, idx) => (
                          <span key={idx} className={styles.searchHit}>{hit}</span>
                        ))}
                        {(searchResult.hits.get(l1.classifierValueKey)?.length ?? 0) > MAX_SEARCH_HITS && (
                          <span className={styles.searchHit}>…</span>
                        )}
                      </button>
                    ))}
                  </div>
                ))}
                {filteredLevel1.length === 0 && (
                  <div className={styles.noResults}>
                    <Text>
                      {t(
                        'common.noResults',
                        'Päring ei tagastanud ühtegi tulemust',
                      )}
                    </Text>
                  </div>
                )}
              </div>,
              document.body,
            )}
        </div>
        )}
      </div>

      {type === 'massDimension' && (
        <MassDimensionModal
          level1Items={level1Items}
          level2Items={level2Items}
          existingEntries={entries}
          onConfirm={handleConfirm}
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
        />
      )}
      {selectedLevel1 && type === 'docCheck' && (
        <DocCheckModal
          level1Item={selectedLevel1}
          level2Items={level2Items}
          level3Items={level3Items}
          existingEntries={entries}
          onConfirm={handleConfirm}
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
        />
      )}
      {selectedLevel1 && type === 'drivingViolation' && (
        <DrivingViolationModal
          level1Item={selectedLevel1}
          level1Items={selectableLevel1}
          level2Items={selectableLevel2}
          level3Items={selectableLevel3}
          existingEntries={entries}
          onConfirm={handleConfirm}
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
        />
      )}

      {entries.length === 0 ? (
        <div className={styles.emptyState}>
          <Text>{t('forms.drive_rest.empty')}</Text>
        </div>
      ) : (
        <div className={styles.entriesContainer}>
          {(() => {
            // massDimension puhul kannavad mitu level-1 kategooriat sama
            // description'i ("Mass" — MASS_N3 ja MASS_N2). Ära korda päist.
            let lastHeader: string | null = null;
            return Object.values(groupedEntries).map((group) => {
              const header =
                type === 'massDimension' ? group.description : group.name;
              const showHeader = header !== lastHeader;
              lastHeader = header;
              return (
            <div key={group.name}>
              {group.entries.length > 0 && showHeader && (
                <div className="mb-1">
                  <strong>{header}</strong>
                </div>
              )}
              {group.entries.map((entry) => (
                <div key={entry.idx} className="mb-1">
                  <Card>
                    <Card.Content className={styles.cardContent}>
                      <div
                        className={
                          type === 'docCheck'
                            ? styles.entryRowDoc
                            : type === 'massDimension'
                              ? styles.entryRowMassDimension
                              : styles.entryRow
                        }
                      >
                        {type === 'massDimension' ? (
                          <>
                            <Text>{entry.level1Name}</Text>
                            <Text>{entry.level2Name}</Text>
                            {entry.severity != '' ? (
                              <Text>{entry.level2Code}</Text>
                            ) : (
                              <div></div>
                            )}
                            {entry.note ? (
                              <Text>{entry.note}</Text>
                            ) : (
                              <div></div>
                            )}
                          </>
                        ) : type !== 'docCheck' ? (
                          <>
                            <Text>{entry.level2Description}</Text>
                            <Text>{entry.level2Name}</Text>
                            <Text>
                              <strong>{entry.level3Code}</strong>
                              <Separator
                                axis="vertical"
                                color="secondary"
                                display="inline"
                                dotSize="small"
                                element="span"
                                spacing={0.3}
                                variant="dot-only"
                              />
                              {entry.level3Name}
                            </Text>
                          </>
                        ) : (
                          <>
                            <Text>{entry.level2Name}</Text>
                            <Text>{entry.level3Code}</Text>
                          </>
                        )}
                        {!readOnly && (
                        <div className="pos-rel-left">
                          <Button
                            icon="delete"
                            id="deleteDoc"
                            visualType="neutral"
                            color="danger"
                            size="small"
                            onClick={() => handleRemoveEntry(entry.idx)}
                          >
                            {t('common.remove')}
                          </Button>
                        </div>
                        )}
                      </div>
                    </Card.Content>
                  </Card>
                </div>
              ))}
            </div>
              );
            });
          })()}
        </div>
      )}
    </div>
  );
}
