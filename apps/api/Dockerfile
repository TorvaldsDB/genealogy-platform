FROM node:22-bookworm-slim

RUN apt-get update -y \
  && apt-get install -y --no-install-recommends ca-certificates openssl \
  && rm -rf /var/lib/apt/lists/* \
  && npm config set strict-ssl false \
  && npm install -g pnpm@9.15.4

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages ./packages
COPY apps/api ./apps/api

RUN pnpm config set strict-ssl false && pnpm install --no-frozen-lockfile
RUN NODE_TLS_REJECT_UNAUTHORIZED=0 pnpm --filter @kinweave/api prisma:generate
RUN pnpm --filter @kinweave/api build

WORKDIR /app/apps/api

EXPOSE 4000

CMD ["sh", "-c", "pnpm prisma:migrate:deploy && pnpm prisma:seed && pnpm start:prod"]
