FROM node:22-alpine AS deps
WORKDIR /app
COPY sms-simulator/package.json ./
RUN npm install

FROM deps AS build
COPY sms-simulator/tsconfig.json ./
COPY sms-simulator/src ./src
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package.json ./
COPY --from=build /app/dist ./dist
EXPOSE 3025
CMD ["node", "dist/index.js"]
