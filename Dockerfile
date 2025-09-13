
FROM node:20 AS builder

WORKDIR /app


ENV NODE_OPTIONS="--max-old-space-size=4096"


COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps

COPY . .

RUN npm run build

FROM node:20-slim AS production


RUN groupadd -r allsport && useradd -r -g allsport -m allsport

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --legacy-peer-deps && npm cache clean --force

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.ts ./next.config.ts

RUN chown -R allsport:allsport /app

USER allsport

EXPOSE 3000

CMD ["npm", "start"]
