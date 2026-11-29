FROM ghcr.io/imputnet/cobalt:11

COPY --chown=node:node --chmod=755 services/download/cobalt-entrypoint.sh /app/cobalt-entrypoint.sh
USER node
CMD ["sh", "/app/cobalt-entrypoint.sh"]
