FROM node:24-bookworm-slim AS dependencies
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:24-bookworm-slim
WORKDIR /app
ENV PORT=3000
ENV QMYY_DATA_DIR=/data
RUN mkdir /data && chown node:node /data
COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json *.js supabase-root-ca.crt ./
COPY public/ ./public/
COPY uploads/ ./uploads/
USER node
EXPOSE 3000
CMD ["node", "server.js"]
