# Solar Marketplace

Marketplace e-commerce moderne pour la vente de materiel solaire, concue pour un contexte africain, avec frontend Vue 3 et backend NestJS.

## Structure

- `apps/frontend`: application Vue 3 + Vite + Tailwind + Pinia
- `apps/backend`: API REST NestJS modulaire

## Demarrage

1. Installer les dependances:
   `npm install`
2. Copier les variables d'environnement:
   `cp apps/backend/.env.example apps/backend/.env`
   `cp apps/frontend/.env.example apps/frontend/.env`
3. Lancer les services:
   `npm run dev:backend`
   `npm run dev:frontend`

## Architecture

- Clean architecture orientee domaine
- Modules backend: auth, users, vendors, products, orders, payments, reviews
- UI segmentee: public, client, vendeur, administrateur
- JWT access + refresh tokens
- Cloudinary pour les images
- PostgreSQL avec TypeORM
- Rate limiting et validation globale
- Reponses listees avec meta de pagination

## Bonus

Le frontend inclut un calculateur solaire permettant de proposer un kit selon la consommation.
# solaire
