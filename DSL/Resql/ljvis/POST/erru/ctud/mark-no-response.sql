/*
description: 'Sweep of outgoing CTUD requests that the Hub accepted (status sent) and nobody answered within
  timeoutMinutes: each becomes error with error_type no_response (erru.ctud_mark_no_response, up to 200 per call).
  Requests that already have an answer, are still sending or have an uncertain send (send_unknown) are not
  touched. A late answer still turns the request into responded. Returns one row per request that was marked.'
namespace: erru
params:
  timeoutMinutes:
    type: integer
returns:
- name: id
  type: number
- name: business_case_id
  type: string
- name: version
  type: number
- name: status
  type: string
*/
SELECT id, business_case_id, version, status
FROM erru.ctud_mark_no_response(:timeoutMinutes::INTEGER, 200);
