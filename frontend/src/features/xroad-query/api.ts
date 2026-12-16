import { ApiError, postSilent } from '../../shared/api/client';
import { buildBody, type XroadQueryDefinition, type XroadQueryValues } from './catalogue';

export interface XroadQueryOutcome {
  ok: boolean;
  status: number;
  /** The endpoint's own answer without `raw`. */
  result: Record<string, unknown> | null;
  /** XTR's whole answer: the X-tee response, or its error. */
  raw: unknown;
}

function split(status: number, ok: boolean, body: unknown): XroadQueryOutcome {
  if (!body || typeof body !== 'object') return { ok, status, result: null, raw: null };
  const { raw, ...result } = body as { raw?: unknown } & Record<string, unknown>;
  return { ok, status, result, raw: raw ?? null };
}

/**
 * The error to show, or null: an X-tee SOAP Fault or XTR failure (`raw.code`/`string`/`message`),
 * a fault inside a successful answer (MTR `faultCode`), or the endpoint's own refusal.
 */
export function errorText(outcome: XroadQueryOutcome): string | null {
  const raw = (outcome.raw ?? {}) as Record<string, unknown>;
  const result = outcome.result ?? {};
  const parts = outcome.ok
    ? [result.faultCode, result.faultString]
    : [raw.code, raw.string ?? raw.message ?? result.message, raw.error ?? result.error];
  const text = parts.filter((p): p is string => typeof p === 'string' && p !== '').join(' · ');
  return text || null;
}

/** A failed X-tee query is a result to show, not an application error. */
export async function runXroadQuery(
  query: XroadQueryDefinition,
  values: XroadQueryValues,
): Promise<XroadQueryOutcome> {
  try {
    return split(200, true, await postSilent<unknown>(query.path, buildBody(query, values)));
  } catch (err) {
    if (err instanceof ApiError) return split(err.status, false, err.body);
    throw err;
  }
}
