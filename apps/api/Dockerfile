# Use Node.js 20 as the base image
FROM node:20-slim AS base

# Install pnpm
RUN npm install -g pnpm

# Set the working directory
WORKDIR /app

# Copy the entire monorepo structure
# (Choreo will provide the context)
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY packages/shared ./packages/shared
COPY apps/api ./apps/api

# Install dependencies
RUN pnpm install --frozen-lockfile

# Generate Prisma client
WORKDIR /app/apps/api
RUN pnpm db:generate

# Build the project
RUN pnpm build

# --- Production Runner ---
FROM node:20-slim AS runner
WORKDIR /app

# Copy necessary files from builder
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=base /app/apps/api/dist ./apps/api/dist
COPY --from=base /app/apps/api/package.json ./apps/api/package.json
COPY --from=base /app/packages/shared/dist ./packages/shared/dist
COPY --from=base /app/packages/shared/package.json ./packages/shared/package.json

EXPOSE 8080
ENV PORT=8080
ENV NODE_ENV=production

# Start the application
CMD ["node", "apps/api/dist/index.js"]
