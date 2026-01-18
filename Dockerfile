FROM node:18 AS build
WORKDIR /app
COPY ./app/package.json ./
RUN npm install --production
COPY ./app ./

FROM node:18-slim
WORKDIR /app
COPY --from=build /app /app
EXPOSE 3000
CMD ["node", "app.js"]

