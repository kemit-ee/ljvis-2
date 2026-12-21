# ERRU XML recovery

Use an authorised DB session against the intended environment. Inspect the message and the business
flow's result first. The inbox controls business processing; the outbox controls transmission. Do not
change technicalId, workflowId, raw_xml, digest, xml_body or deadline to force a replay.

## Inspect one message

In psql, set the actual inbox id, then inspect both sides:

```sql
\set inbox_id 123
SELECT id, technical_id, message_type, status, attempts, deadline_at, last_error
FROM erru.xml_inbox WHERE id = :inbox_id;
SELECT id, technical_id, status, attempts, deadline_at, delivered_at, last_error
FROM erru.xml_outbox WHERE inbox_id = :inbox_id;
```

A processed inbox with an expired outbox can be correct: the notification was processed, but its
response deadline elapsed. A failed inbox is not evidence that the business operation had no effect;
its idempotent flow must inspect/resume already committed work.

## Resume a failed inbox

Fix the dependency or mapping error first. An exact redelivery of the stored request also revives a
failed inbox. To schedule it manually:

```sql
-- The inbox is append-only: the state is the newest erru.xml_inbox_event of the row, a reset is a new event.
INSERT INTO erru.xml_inbox_event (inbox_id, seq, event_type, attempts)
SELECT id, seq + 1, 'received', 0
  FROM erru.xml_inbox_current
 WHERE id = :inbox_id AND status = 'failed';
```

The retry budget (`attempts`) starts again from 0; the unique index on `(inbox_id, seq)` refuses the insert if the row changed in the meantime. Conflicting redeliveries are listed in `erru.xml_inbox_conflict`.

Only failed rows are reset. Do not steal a live processing lease. The periodic worker scan (the ruuter-internal
cron `erru-xtr-async-requests` which picks up `received` rows that have a stored `request_json`) picks up
the row; NU/NCR/RSI recovery continues even when the original response deadline passed. The existing
outbox, if any, stays immutable. Check the final inbox state, business snapshots, notification and
single audit event. If the cause remains, the inbox will fail again after its finite attempt budget.

## How a request is processed

All five inbound request flows (`xtr/inbound/<message>`: NU, NCR, RSI, CGR, CTUD) take the claim in `xml-inbox/accept` (claimed_by `erru-xml-adapter-xtr`, 3 minute lease), start `xtr/worker/<message>` in a background task (Ruuter `detach`) and return 202. The acknowledgement or response is sent by the worker, after the Hub has received the 202. The worker closes the row with `xml-inbox/finish`. The cron `erru-xtr-async-requests` is the recovery path only: it takes a row when the lease has expired (for example, Ruuter restarted during the work) or the row was sent back for a retry. The Hub does not redeliver a request that got 202, so a transient failure is retried by the cron (NU/NCR/RSI also after the response window, their business effects must happen). Ruuter `detach.max_inflight` limits the number of workers that run at the same time; when it is exceeded, the inbound flow returns 500 and the Hub sends the request again.

## Outgoing messages in the log

The XTR bridge (`erru-xml-adapter`) logs only its failures. Ruuter writes one line per message sent through it (requests in `ruuter`, answers and ErrorNotification in `ruuter-internal`):

```
ERRU out <message> technicalId=<uuid> workflowId=<uuid> hub=<Hub HTTP status>
```

`hub=xtr-<status>` means the bridge did not reach the Hub or refused the message, `hub=none` means no response from the bridge. A transport failure between Ruuter and the bridge writes no line.

The `technicalId` of an acknowledgement or response is derived from the request, so it can be computed for any received request:

```sql
SELECT technical_id AS request_technical_id, workflow_id,
       overlay(overlay(md5('erru-response:' || technical_id::text) placing '4' from 13) placing '8' from 17)::uuid AS answer_technical_id
  FROM erru.xml_inbox
 WHERE received_at BETWEEN :from AND :to;
```

The cron runs every 5 seconds (CronManager trigger `*/5 * * * * ?`). The tick does not need to be shorter, for these reasons:

- The inbound flow starts the worker itself. In the test of 30 November 2026, all 1898 worker runs started from the inbound flow and 0 from the cron.
- A row that the cron must recover is held by a lease of 3 minutes (inbound claim) or 15 minutes (cron claim). A tick of 1 s instead of 5 s does not make this recovery faster in a way that matters for the 18 s Hub window.
- A tick of 1 s ran one `xml-inbox/claim-due` query every second. In the same test the cron run time grew from 29 ms to 45 ms (average) and the `claim-due` time grew from 33 ms to 46 ms (p95), because the query scans the 6 hour window.

Warning: when the detach flow is not deployed in an environment, the cron is the only worker. A tick of 5 s then limits the throughput to 10 rows per 5 s (2 rows per second at most for a full batch). Deploy the detach flow first, or set the trigger back to `*/1 * * * * ?` in `scripts/generate-erru-xtr-requests.py` and generate the files again.

## CGR and CTUD failures on the request itself

A CGR or CTUD failure is also written to `erru.cgr_request` / `erru.ctud_request` (status `error`, `error_type`, `error_code`, `error_message`),
so it shows on the request page. `erru.xml_inbox` remains the source for recovery.

| `error_type` | Direction | Written by |
| --- | --- | --- |
| `error_notification` | outgoing | `xtr/inbound/ErrorNotification` (`erru/{cgr,ctud}/record-hub-error`, by workflowId, then businessCaseId) |
| `no_response` | outgoing | CronManager `erru-{cgr,ctud}-no-response`, every 5 minutes; window `timeoutMinutes` (default 60) |
| `error_notification_sent` | incoming | `xtr/worker/CheckGoodRepute_Request` / `CheckTransportUndertakingData_Request` |
| `answer_expired` | incoming | the same worker, and `xml-inbox/claim-due` for rows it closes itself |
| `answer_rejected` | incoming | the worker (Hub or XSD rejected the answer), or a Hub ErrorNotification about our answer |

Recording an incoming failure is best effort: if it fails, the inbox row is still closed. Failures that happened
before this change are not copied to the requests. Recovering an inbox row does not take the request out of `error`.
An ErrorNotification for a request that is already `responded` is kept only in `erru.xml_inbox`.

## Resume an open inbox older than 6 hours

The cron scan (`xml-inbox/claim-due`, `xml-inbox/due-oneway`) reads only the rows whose newest event is at
most 6 hours old. In normal operation an open row is never that old: a lease is at most 15 minutes, a retry
delay is at most 30 seconds (a requeued request: 2 s after the first attempt, 5 s after the second), and the cron takes the row over with a new event. A row stays open for longer only when
the cron did not run (for example, `ruuter-internal` or CronManager was stopped). A Hub redelivery of the same
message also revives the row, because `xml-inbox/accept` adds a new event.

`xml-inbox/claim-due` also closes every CGR and CTUD row whose Hub response window (`deadline_at`) has passed.
It adds a `processed` event with the reason `response deadline passed, answer not delivered`, at most 500
rows per call. NU, NCR and RSI rows are never closed this way.

After a long outage, find the open rows that the cron does not see any more:

```sql
SELECT id, message_type, status, claimed_by, attempts, received_at
  FROM erru.xml_inbox_current
 WHERE status IN ('received', 'processing')
   AND request_json IS NOT NULL
   AND id IN (SELECT inbox_id FROM erru.xml_inbox_event
               GROUP BY inbox_id HAVING max(created_at) <= now() - interval '6 hours')
 ORDER BY id;
```

Make sure that no worker still holds the row (the lease is expired). Then put the row back into the queue with a
new event. The attempt counter is kept:

```sql
INSERT INTO erru.xml_inbox_event (inbox_id, seq, event_type, attempts)
SELECT id, seq + 1, 'received', attempts
  FROM erru.xml_inbox_current
 WHERE id = :inbox_id
   AND (status = 'received' OR (status = 'processing' AND lease_expires_at < now()));
```

## Retry delivery for a processed inbox

Do not reset the inbox to fix a failed outbox. After correcting a temporary delivery/configuration
problem, retry only if the **original** response deadline still permits it:

```sql
BEGIN;
SELECT id, status, deadline_at FROM erru.xml_outbox WHERE inbox_id = :inbox_id FOR UPDATE;
UPDATE erru.xml_outbox
SET status = 'pending', attempts = 0, next_attempt_at = NULL,
    claimed_by = NULL, claimed_at = NULL, lease_expires_at = NULL
WHERE inbox_id = :inbox_id AND status = 'failed' AND deadline_at > now();
UPDATE erru.xml_outbox
SET status = 'expired'
WHERE inbox_id = :inbox_id AND status = 'failed' AND (deadline_at IS NULL OR deadline_at <= now());
COMMIT;
```

Retries reuse the exact XML and outbound technicalId. If the Hub permanently rejected the content,
repeating those bytes is not a repair. If time expired, resolve the incident with the integration
owner; a new workflow must originate through the agreed protocol, not by extending this deadline.
A 2xx records transport delivery only; processing of a later Hub ErrorNotification is not implemented
by this adapter.

The automated regression tests exercise failed-inbox revival, incomplete-business recovery with an
existing EN, and failed-outbox requeue without duplicating the business effect or regenerating XML.

## Deployment preflight and business schema ownership

`20261201084000-audit-monotonic-ids` supplies the shared audit ULID generator. Audit callers pass
an empty event_id to use it instead of generating base36 IDs in JavaScript. Allocation holds the
chain-tip transaction lock and advances beyond the last ULID, including same-millisecond inserts
and clock rollback. Always allocate immediately in the INSERT transaction; do not preallocate IDs.
Deploy the generator and all changed callers together. Already misordered legacy IDs are not repaired
by this migration. Rolling it back restores the old generator and loses the monotonic guarantee.

`20261201085000-erru-inbound-business-recovery` owns the RSI answered index, audit function and
`erru.inbound_audit_key`. The transport changeset owns only inbox/outbox and their triggers;
rolling it back does not remove business recovery objects.

Before applying the business changeset, check for older concurrent RSI completions:

```sql
SELECT technical_id, count(*) AS answered_snapshots
FROM erru.rsi_message
WHERE direction = 'incoming' AND status = 'answered'
GROUP BY technical_id HAVING count(*) > 1;
```

Any result blocks deployment. Reconcile the snapshots with the business owner; do not automatically
delete history or keep an arbitrary row. The changeset stops with an explicit diagnostic before
creating the unique index. Run it with ingestion paused for deployment; the unique index is the
final concurrency guard.

Audit deduplication keys are separate from the normal ULID `audit.audit_event.event_id`; they commit
in the same transaction under a per-key lock. Keep the key table when archiving audit events.
Rolling back the business changeset removes deduplication state: stop inbound processing first and
retain that state for a later reinstallation. Transport rollback alone does not have this effect.

These changesets are unreleased. A local database with earlier versions applied needs a fresh test
schema or an explicitly planned upgrade; clearing checksums alone does not apply changed SQL.
If the old implementation wrote `erru:...` event IDs, replacing the function does not repair their
historical order. Do not rewrite immutable audit IDs or hashes in place. Production history, if any,
requires a separate reviewed repair/migration plan. Our verification uses a fresh isolated CI DB.

## CGR integration acceptance

The CGR inbound handler forwards both 7A-only (name/date of birth) and 7B-only
(certificate) searches to the configured registry after the local UNFIT search.
The demo MTR mock supports both choices. It returns full manager details for a match.
The response identifies a name search as `NYSIIS` and a certificate-only search as `CPC`.

CTUD forwards all three choices: licence/name, licence/vehicle, and name/vehicle.
The last choice does not require a licence number in the inbound handler or demo mock.
When no licence number was supplied, the response reports `VehicleRegistration`.

The production SOAP adapters have narrower contracts. The CGR adapter requires all six
identifying fields. The CTUD adapter requires a licence or true-copy number.
These adapters cannot complete every valid ERRU search. Product/MTR owners must confirm
an endpoint that supports the missing searches before production acceptance. Do not
remove required SOAP fields or return `NotFound` for an unsupported search. The inbound
handler treats registry rejection as a technical failure and does not store an answered
snapshot. Demo mock tests do not prove production registry support.

The §6.4 totals rule is labelled CTUD and conditional on requestAllVehicles, while the corresponding
aggregate attributes are in the CGR XSD. Until clarified with the integration owner, CGR preserves
MTR aggregates and does not reject a response merely because they differ from the listed records.
XSD and unambiguous semantic validations remain enabled. Verify representative MTR responses before
production; a mock is not evidence about real aggregate semantics.

The local CGR source is forms.good_repute_form. Its validated chk_grf_unfit_dates_required constraint
requires both dates for fitness_status='unfit'. Preflight imported/legacy data in the target DB:

```sql
SELECT count(*) AS unfit_without_end_date
FROM forms.good_repute_form
WHERE fitness_status = 'unfit' AND unfit_until_date IS NULL;
SELECT conname, convalidated
FROM pg_constraint
WHERE conrelid = 'forms.good_repute_form'::regclass
  AND conname = 'chk_grf_unfit_dates_required';
```

Do not invent an end date or weaken the explicit ERRU Unfit requirement. If a real external source
supports indefinite unfitness, agree a protocol representation before enabling those responses.
