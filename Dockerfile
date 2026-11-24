# Build stage: full install (the build needs dev tools such as TypeScript and Tailwind).
FROM node:24.22.3-alpine3.24 AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Runtime stage: only the traced standalone server and its static assets.
# ponytail: no `public/` copy, add `COPY --from=build /app/public ./public` once that folder exists.
FROM node:24.22.3-alpine3.24 AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=80 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static

# Docker lets a non-root user bind port 80 inside the container.
USER node
EXPOSE 80
CMD ["node", "server.js"]
