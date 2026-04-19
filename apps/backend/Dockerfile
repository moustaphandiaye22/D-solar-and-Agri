FROM node:18-alpine

WORKDIR /app

# Copie des fichiers de dépendances
COPY package.json ./

# Installation des dépendances du backend
RUN npm install

# Copie du dossier prisma et génération du client
COPY prisma ./prisma
RUN npx prisma generate

# Copie de tout le code source du backend
COPY . .

# Build de l'application NestJS
RUN npm run build

# Exposition du port
EXPOSE 3000

# Commande de démarrage en production
CMD ["node", "dist/main.js"]
