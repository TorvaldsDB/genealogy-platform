FROM node:22-bookworm-slim

ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm config set strict-ssl false \
  && npm install -g pnpm@9.15.4

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
RUN mkdir -p apps/web packages/ui packages/types
COPY apps/web/package.json ./apps/web/package.json
COPY packages/ui/package.json ./packages/ui/package.json
COPY packages/types/package.json ./packages/types/package.json

RUN pnpm config set strict-ssl false && pnpm install --no-frozen-lockfile

COPY packages ./packages
COPY apps/web ./apps/web
RUN pnpm --filter @kinweave/web build

WORKDIR /app/apps/web

EXPOSE 3000

CMD ["pnpm", "start"]
