FROM node:22-alpine AS build

WORKDIR /app
COPY package.json .
RUN npm install
COPY . .
RUN npx prisma generate && npm run build

FROM node:22-alpine

WORKDIR /app
COPY package.json .
RUN npm install --omit=dev
COPY prisma ./prisma
COPY --from=build /app/dist ./dist
RUN npx prisma generate

EXPOSE 3001

CMD ["sh", "-c", "for i in $(seq 1 30); do npx prisma db push --accept-data-loss && break; sleep 2; done; node dist/index.js"]
