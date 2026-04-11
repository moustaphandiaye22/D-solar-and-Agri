FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY apps/backend/package.json ./apps/backend/package.json

RUN npm install

COPY . .

RUN npm run build:backend

EXPOSE 3000

CMD ["npm", "run", "dev:backend"]
