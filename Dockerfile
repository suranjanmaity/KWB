# Multi-stage production Dockerfile for Kaam Wale Bhaiya (KWB)
FROM node:22-alpine AS builder

WORKDIR /app

# Install build dependencies for native sqlite compilation if needed
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm ci

COPY . .

# Final runtime image
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy node_modules and code from builder
COPY --from=builder /app /app

EXPOSE 3000

CMD ["node", "server/app.js"]
