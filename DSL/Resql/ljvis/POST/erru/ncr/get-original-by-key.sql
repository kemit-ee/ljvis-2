/*
description: The NCR message as it was received - the first snapshot of the given ncr_message_key. Used to show the
  original notice content next to the fields of the foreign violation form created from it.
namespace: erru
params:
  ncrMessageKey:
    type: integer
    required: true
returns:
- name: business_case_id
  type: string
  nullable: true
- name: sent_at
  type: string
  nullable: true
- name: ncr_from
  type: string
  nullable: true
- name: originating_authority
  type: string
  nullable: true
- name: request_source
  type: string
  nullable: true
- name: request_purpose
  type: string
  nullable: true
- name: transport_undertaking_name
  type: string
  nullable: true
- name: community_licence_number
  type: string
  nullable: true
- name: vehicle_registration_number
  type: string
  nullable: true
- name: vehicle_registration_country
  type: string
  nullable: true
- name: check_result
  type: string
  nullable: true
- name: check_date
  type: string
  nullable: true
- name: minor_infringement
  type: string
  nullable: true
- name: serious_infringements
  type: string
  nullable: true
*/
SELECT
  business_case_id,
  sent_at,
  ncr_from,
  originating_authority,
  request_source,
  request_purpose,
  transport_undertaking_name,
  community_licence_number,
  vehicle_registration_number,
  vehicle_registration_country,
  check_result,
  check_date,
  minor_infringement::text,
  serious_infringements::text
FROM erru.ncr_message
WHERE ncr_message_key = :ncrMessageKey::BIGINT
ORDER BY created_at, id
LIMIT 1;
