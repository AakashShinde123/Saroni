# =============================================
# WELNACEUTICALS BACKEND - Production Dockerfile
# Express.js + Prisma + PostgreSQL
# =============================================

FROM node:20-alpine AS base

# -- Dependencies stage --
FROM base AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app
COPY package.json package-lock.json ./
COPY prisma ./prisma/
RUN npm ci --legacy-peer-deps
RUN npx prisma generate

# -- Production stage --
FROM base AS runner
RUN apk add --no-cache openssl
WORKDIR /app

ENV NODE_ENV=production

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 expressjs

# Copy dependencies and app code
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/node_modules/.prisma ./node_modules/.prisma
COPY . .

# Create uploads directory
RUN mkdir -p uploads/encrypted && chown -R expressjs:nodejs uploads

USER expressjs

EXPOSE 4000
ENV PORT=4000

CMD ["node", "src/server.js"]
