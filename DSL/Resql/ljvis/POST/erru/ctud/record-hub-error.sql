/*
description: 'Record a Hub ErrorNotification on the CTUD request it is about (erru.ctud_record_hub_error).
  The request is found by workflowId (Header/@workflowId), for an outgoing request also by businessCaseId.
  An outgoing request in sending / send_unknown / sent (or one that was already marked no_response) becomes
  error with error_type error_notification; an incoming one in received / answered becomes error with
  error_type answer_rejected. The Hub statusCode goes to error_code, statusMessage to error_message.
  Zero rows: unknown request, already in error, or already answered (nothing is changed).'
namespace: erru
params:
  workflowId:
    type: string
    required: false
  businessCaseId:
    type: string
    required: false
  errorCode:
    type: string
    required: false
  errorMessage:
    type: string
    required: false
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
FROM erru.ctud_record_hub_error(NULLIF(:workflowId, '')::UUID, NULLIF(:businessCaseId, ''), NULLIF(:errorCode, ''), NULLIF(:errorMessage, ''));
