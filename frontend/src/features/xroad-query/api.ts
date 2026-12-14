import { ApiError, postSilent } from '../../shared/api/client';
import { buildBody, type XroadQueryDefinition, type XroadQueryValues } from './catalogue';

export interface XroadRawResponse {
  json: unknown;
  /** The unchanged XML; null when XTR does not return it (`allow_raw_xml`). */
  xml: string | null;
}

export interface XroadQueryOutcome {
  ok: boolean;
  status: number;
  /** The endpoint's own answer without `raw`. */
  result: Record<string, unknown> | null;
  raw: XroadRawResponse | null;
}

function split(status: number, ok: boolean, body: unknown): XroadQueryOutcome {
  if (!body || typeof body !== 'object') return { ok, status, result: null, raw: null };
  const { raw, ...result } = body as { raw?: XroadRawResponse } & Record<string, unknown>;
  return { ok, status, result, raw: raw ?? null };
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
