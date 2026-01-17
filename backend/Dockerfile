FROM node:22-alpine AS builder
WORKDIR /app

# Needed for Prisma engine (OpenSSL) in Alpine
RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm install

COPY tsconfig.json ./
COPY prisma ./prisma
ENV DATABASE_URL="postgresql://postgres:postgres@db:5432/boxsploit_training"
RUN npx prisma generate

COPY src ./src
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000
ENV DATABASE_URL="postgresql://postgres:postgres@db:5432/boxsploit_training"

# Needed for Prisma engine (OpenSSL) in Alpine
RUN apk add --no-cache openssl

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY prisma ./prisma

EXPOSE 4000
CMD ["node", "dist/server.js"]
