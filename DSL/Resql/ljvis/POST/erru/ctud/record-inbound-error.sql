/*
description: 'Record our own failure on an INCOMING CTUD request (erru.ctud_record_inbound_error), found by the
  technicalId of the message: errorType answer_expired (Hub response window passed), answer_rejected (the Hub
  or the XSD rejected our answer) or error_notification_sent (we answered with an ErrorNotification, errorCode
  is its statusCode). A request that was never stored is created in status error from the receipt
  (erru.xml_inbox.request_json). Idempotent: zero rows when the request is already in error or unknown.'
namespace: erru
params:
  technicalId:
    type: string
  errorType:
    type: string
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
FROM erru.ctud_record_inbound_error(NULLIF(:technicalId, '')::UUID, :errorType, NULLIF(:errorCode, ''), NULLIF(:errorMessage, ''));
