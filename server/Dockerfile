FROM node:22-alpine AS build
WORKDIR /app/server
COPY server/package*.json ./
RUN npm install --no-audit --no-fund
COPY server/ ./
COPY shared/ /app/shared/
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app/server
ENV NODE_ENV=production
COPY server/package*.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY --from=build /app/server/dist/ ./dist/
USER node
EXPOSE 5000
CMD ["node", "dist/server/src/index.js"]
