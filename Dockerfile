# syntax=docker/dockerfile:1

# =====================================================================
# STAGE 1: BASE
# =====================================================================
FROM node:24-alpine AS base
WORKDIR /app

# Copy package.json and npm's lock file (if it exists)
COPY package.json package-lock.json* ./

# =====================================================================
# STAGE 2: DEPENDENCIES
# =====================================================================
FROM base AS deps
# "npm ci" is the standard command to install exact dependency versions deterministically
RUN npm ci

# =====================================================================
# STAGE 3: DEVELOPMENT
# =====================================================================
FROM deps AS development
ENV NODE_ENV=development
COPY . .
EXPOSE 5000
CMD ["npm", "run", "dev"]

# =====================================================================
# STAGE 4: PRODUCTION DEPENDENCIES
# =====================================================================
FROM base AS prod-deps
# Install ONLY production tools, ignoring development dependencies
RUN npm ci --omit=dev

# =====================================================================
# STAGE 5: PRODUCTION
# =====================================================================
FROM node:24-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

# The official node image ships with a pre-created non-root 'node' user — no need to create one manually

COPY --from=prod-deps /app/node_modules ./node_modules
# Copy all your code (including the src folder)
COPY . .

USER node

EXPOSE 5000
# Tell Node exactly where to find your server file
CMD ["node", "src/server.js"]