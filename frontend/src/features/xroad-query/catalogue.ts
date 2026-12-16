import { PERMISSIONS } from '../../constants/constants';
import { PUNISHMENT_REGISTER_PERMISSION } from '../control-forms/proceedingOutcome';

/**
 * The queries offered on Haldus > X-tee päringud. A new query is one more entry here (plus its
 * texts in `xroadQuery.*`); its endpoint must accept `includeRaw` and answer with `raw`.
 */
export interface XroadQueryField {
  name: string;
  type?: 'date';
  maxLength?: number;
  /** A filled value must match this before the query can be sent. */
  pattern?: RegExp;
}

export interface XroadQueryDefinition {
  id: 'penalties' | 'mtrGoodRepute';
  path: string;
  permissions: string[];
  /** The alternative ways to identify the subject; each block must be filled completely. */
  groups: { id: string; fields: XroadQueryField[] }[];
  /** True when the endpoint refuses values from two blocks at once. */
  onlyOneGroup: boolean;
  optional: XroadQueryField[];
  /** Keys the endpoint needs besides the fields above. */
  fixedBody: Record<string, string>;
}

const date = (name: string): XroadQueryField => ({ name, type: 'date' });

export const XROAD_QUERIES: XroadQueryDefinition[] = [
  {
    id: 'penalties',
    path: '/v1/xroad/etoimik/kehtivad-karistused',
    permissions: [PERMISSIONS.XTEE_QUERY, PUNISHMENT_REGISTER_PERMISSION],
    groups: [
      { id: 'personalCode', fields: [{ name: 'personalCode', maxLength: 11, pattern: /^\d{11}$/ }] },
      { id: 'foreignPerson', fields: [{ name: 'firstName' }, { name: 'lastName' }, date('birthDate')] },
      { id: 'company', fields: [{ name: 'registryCode', maxLength: 8, pattern: /^\d{8}$/ }] },
    ],
    onlyOneGroup: true,
    optional: [],
    fixedBody: {},
  },
  {
    id: 'mtrGoodRepute',
    path: '/v1/xroad/mtr/check-transport-manager-good-repute',
    permissions: [PERMISSIONS.XTEE_QUERY],
    groups: [
      { id: 'mtrName', fields: [{ name: 'firstName' }, { name: 'lastName' }, date('birthDate')] },
      {
        id: 'mtrCertificate',
        fields: [
          { name: 'cpcDocumentNumber' },
          { name: 'cpcDocumentIssueCountry', maxLength: 2, pattern: /^[A-Za-z]{2}$/ },
          date('cpcDocumentIssueDate'),
        ],
      },
    ],
    onlyOneGroup: false,
    optional: [{ name: 'birthPlace' }, { name: 'personIdentifier', maxLength: 11, pattern: /^\d{11}$/ }],
    fixedBody: {},
  },
];

export type XroadQueryValues = Record<string, string>;

const fieldsOf = (query: XroadQueryDefinition): XroadQueryField[] => [
  ...query.groups.flatMap((g) => g.fields),
  ...query.optional,
];

const value = (values: XroadQueryValues, name: string): string => (values[name] ?? '').trim();

/** Blocks the user has typed anything into. */
export const touchedGroups = (query: XroadQueryDefinition, values: XroadQueryValues) =>
  query.groups.filter((g) => g.fields.some((f) => value(values, f.name)));

export function canSubmit(query: XroadQueryDefinition, values: XroadQueryValues): boolean {
  const complete = query.groups.filter((g) => g.fields.every((f) => value(values, f.name)));
  const malformed = fieldsOf(query).some(
    (f) => f.pattern && value(values, f.name) && !f.pattern.test(value(values, f.name)),
  );
  const tooManyGroups = query.onlyOneGroup && touchedGroups(query, values).length > 1;
  return complete.length > 0 && !malformed && !tooManyGroups;
}

/** Every field is sent, unused ones as '' (the endpoints' allowlists expect the keys). */
export function buildBody(query: XroadQueryDefinition, values: XroadQueryValues): Record<string, unknown> {
  return {
    ...Object.fromEntries(fieldsOf(query).map((f) => [f.name, value(values, f.name)])),
    ...query.fixedBody,
    sourceType: 'xroad_query',
    sourceRecordId: '',
    includeRaw: true,
  };
}
