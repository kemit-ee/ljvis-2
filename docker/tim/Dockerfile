# TIM 0.5.0+ on distroless (no shell, no apt, no tini, runs as UID 65532).
# Anything that needs a shell (RSA key generation, TARA-Mock CA hand-off) is
# done by the tim-init one-shot service (docker/tim/Dockerfile.init); TIM
# itself only gets the config file.
FROM turnerrainer/tim:0.5.0-alpha@sha256:025c58e220b01f6eb8259581cc8e60159db1163a240abde3ebda5b64b1f3a901

COPY docker/tim/tim.yaml /app/tim.yaml
