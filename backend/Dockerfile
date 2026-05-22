FROM node:20-alpine

# Install system dependencies needed for Prisma on Alpine Linux
RUN apk add --no-cache libc6-compat openssl

WORKDIR /usr/src/app

# Copy dependency configuration files and Prisma schema first to leverage Docker layer caching
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies (development and production)
RUN npm install

# Pre-generate Prisma client so it's ready in the container context
RUN npx prisma generate

# Copy the rest of the backend files
COPY . .

# Expose Express server port
EXPOSE 5000

# Automatically sync database schema, run the database seed file, and launch backend with live-reload (tsx watch)
CMD ["sh", "-c", "npx prisma db push && npx prisma db seed && npm run dev"]
