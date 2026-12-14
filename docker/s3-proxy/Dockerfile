FROM node:22-alpine
WORKDIR /app
COPY docker/s3-proxy/package.json .
# npm is only needed to install dependencies, not at runtime.
RUN apk upgrade --no-cache \
 && npm install --production \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx /root/.npm
COPY docker/s3-proxy/server.js .
# Turvaaudit 2026-11: mitte-root kasutaja; production-režiim ei lekita stacktrace'e.
ENV NODE_ENV=production
USER node
EXPOSE 3010
CMD ["node", "server.js"]
