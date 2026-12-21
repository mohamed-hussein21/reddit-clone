# syntax=docker/dockerfile:1

ARG NODE_VERSION=24

# ---------- Stage 1: build the React app ----------
FROM node:${NODE_VERSION}-alpine AS client-build

WORKDIR /app/client

# The API url is baked into the React build (Vite reads it at build time)
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

COPY client/package*.json ./
RUN npm ci

COPY client/ ./
RUN npm run build

# ---------- Stage 2: the server (it also serves the built React app) ----------
FROM node:${NODE_VERSION}-alpine

ENV NODE_ENV=production

WORKDIR /app/server

COPY server/package*.json ./
RUN npm ci --omit=dev

COPY --chown=node:node server/ ./
COPY --from=client-build --chown=node:node /app/client/dist /app/client/dist

USER node

EXPOSE 5000

CMD ["npm", "start"]
