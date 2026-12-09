# syntax=docker/dockerfile:1.7
# Release wrapper for XTR: official upstream image (>= 0.6.1-rc already decodes the five predefined
# XML entities, so the former local source build with the patch is gone) + DSL + WSDL.
ARG XTR_RUNTIME_IMAGE=harbor.kemitaws.ee/dockerhub/turnerrainer/xtr@sha256:3354b15007c0fb876c522a2f8069b4dbb209ecf0e5e5ea120f3abfb0e4428f14
FROM ${XTR_RUNTIME_IMAGE}
COPY DSL/xtr /DSL
# LJVIS1 SOAP contract: WSDL + .soap.yaml (inbound SOAP → Ruuter.internal, schema-aware outbound).
# The deployed xtr.yaml must set wsdl_watch_dir: /wsdl and inbound.port / inbound.public_base_url.
COPY docker/xtr-inbound/wsdl /wsdl
# The image runs as the non-root xtr user: file modes of the build checkout must not decide
# whether it can read the contract (a 0600 WSDL makes XTR refuse to start).
USER root
RUN chmod -R a+rX /DSL /wsdl
USER xtr
