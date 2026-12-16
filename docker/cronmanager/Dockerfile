# Release wrapper for CronManager. The scheduler configuration and job DSLs are
# baked into the image so they are versioned and promoted together.
ARG CRONMANAGER_IMAGE=harbor.kemitaws.ee/dockerhub/turnerrainer/cronmanager:0.3.0-alpha@sha256:c14f8198f3bcf360a45cca077710d26eb20d6946aed0815e3fe8570073b17d53
FROM ${CRONMANAGER_IMAGE}

# Pull in the available Debian updates on top of the pinned upstream image
# (same approach as docker/ruuter); the app files are unchanged.
USER root
RUN apt-get update -qq \
 && apt-get upgrade -y --no-install-recommends \
 && rm -rf /var/lib/apt/lists/*
USER cronmanager

COPY --chown=cronmanager:cronmanager cronmanager.yaml /app/cronmanager.yaml
COPY --chown=cronmanager:cronmanager DSL/CronManager /app/DSL/jobs
