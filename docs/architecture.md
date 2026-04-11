# Architecture

## Vision

Le projet est organise comme un monorepo avec deux applications:

- `apps/frontend`: experience utilisateur, segmentation par role, et communication API
- `apps/backend`: domaine e-commerce, securite, orchestration des cas d'usage et exposition REST

## Backend

Chaque module NestJS suit une organisation simple et propre:

- `controller`: interface HTTP
- `service`: cas d'usage et logique metier
- `dto`: validation
- `entities`: modeles persistants
- `shared`: guards, decorators, filtres, interceptors et pagination

Modules presentes:

- `auth`
- `users`
- `vendors`
- `products`
- `orders`
- `payments`
- `reviews`
- `cloudinary`

## Frontend

L'application Vue 3 est structuree par responsabilite:

- `views/public`: landing, catalogue, fiche produit, boutique vendeur, auth
- `views/client`: dashboard client, panier, commandes, profil
- `views/vendor`: pilotage boutique
- `views/admin`: moderation et statistiques
- `components`: composants reutilisables
- `stores`: Pinia pour auth et panier
- `services`: appels API Axios

## Scalabilite

- JWT access/refresh pour l'authentification
- PostgreSQL pour la persistence
- Cloudinary pour les medias
- Docker pour l'orchestration locale
- Redis deja prevu dans `docker-compose.yml` pour le cache ou les files si besoin
