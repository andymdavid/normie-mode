FROM node:22.23.4-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY . .
RUN npm run build

FROM oven/bun:1.4.4-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server
COPY --from=build /app/data/discovery-browse.json ./data/discovery-browse.json
COPY --from=build /app/data/discovery-review.json ./data/discovery-review.json
EXPOSE 3000
CMD ["bun", "server/index.ts"]
