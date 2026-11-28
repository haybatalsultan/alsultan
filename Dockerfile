# HAYBAT AL SULTAN PRO - Production Monolith Container
FROM node:20-slim
WORKDIR /app

# Build arguments provided by Easypanel
ARG HAYBAT_DATA_DIR=/app/data
ARG GIT_SHA

ENV NODE_ENV=production
ENV PORT=3001
ENV ELECTRON_SKIP_BINARY_DOWNLOAD=1
ENV HAYBAT_DATA_DIR=${HAYBAT_DATA_DIR}
ENV GIT_SHA=${GIT_SHA}

# Install production dependencies cleanly (glibc on debian slim guarantees binary compatibility for @libsql)
COPY package*.json ./
COPY .npmrc* ./
RUN npm install --omit=dev --no-audit --no-fund --legacy-peer-deps || npm install --omit=dev --no-audit --no-fund --legacy-peer-deps --no-package-lock

# Copy pre-built application files and assets
COPY . .

# Ensure data directory exists
RUN mkdir -p ${HAYBAT_DATA_DIR} /app/data

EXPOSE 3001

CMD ["node", "server_libsql.cjs"]
