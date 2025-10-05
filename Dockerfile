FROM node:20 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build:ssr

FROM node:20
WORKDIR /app
COPY --from=build /app/dist /app/dist
EXPOSE 4000
CMD ["node", "dist/iMister/server/main.js"]
