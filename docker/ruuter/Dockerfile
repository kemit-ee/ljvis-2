FROM turnerrainer/ruuter:0.14.0-rc@sha256:80962f226a49dfee6c8ba9a71c6d18aa02b170deceece2e87007613abcebc2b1

# Upstream base is Debian 12 and lags behind security fixes (Trivy: libbrotli1
# CVE-2026-111497 etc.). Pull in the available Debian updates on top of the
# pinned image; the app files are unchanged.
USER root
RUN apt-get update -qq \
 && apt-get upgrade -y --no-install-recommends \
 && rm -rf /var/lib/apt/lists/*
USER ruuter
RUN rm -rf /app/DSL/samples /app/DSL/guarded-demo
COPY DSL/Ruuter/ljvis /app/DSL/ljvis
COPY DSL/Ruuter/xtee-mock /app/DSL/xtee-mock
COPY constants.ini /app/constants.ini
COPY ruuter.yaml /app/ruuter.yaml
