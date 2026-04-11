FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY apps/frontend/package.json ./apps/frontend/package.json

RUN npm install

COPY . .

RUN npm run build:frontend

EXPOSE 5173

CMD ["npm", "run", "dev:frontend"]
