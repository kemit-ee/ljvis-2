# Release wrapper for CronManager. The scheduler configuration and job DSLs are
# baked into the image so they are versioned and promoted together.
ARG CRONMANAGER_IMAGE=harbor.kemitaws.ee/dockerhub/turnerrainer/cronmanager:0.3.0-alpha@sha256:c14f8198f3bcf360a45cca077710d26eb20d6946aed0815e3fe8570073b17d53
FROM ${CRONMANAGER_IMAGE}

COPY --chown=cronmanager:cronmanager cronmanager.yaml /app/cronmanager.yaml
COPY --chown=cronmanager:cronmanager DSL/CronManager /app/DSL/jobs
