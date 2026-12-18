# D-Solar and Agri

Plateforme e-commerce dédiée aux solutions solaires et agricoles. Elle permet aux clients de consulter un catalogue, estimer leurs besoins, commander et suivre leurs achats. Une console d'administration permet de gérer les produits, les commandes, les paiements, les utilisateurs, les messages et les informations de l'entreprise.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Installer sur un ordinateur](#installer-sur-un-ordinateur)
- [Architecture](#architecture)
- [Prérequis](#prérequis)
- [Installation locale](#installation-locale)
- [Variables d'environnement](#variables-denvironnement)
- [Commandes disponibles](#commandes-disponibles)
- [Utilisation](#utilisation)
- [API](#api)
- [Base de données](#base-de-données)
- [Déploiement](#déploiement)
- [Dépannage](#dépannage)

## Fonctionnalités

### Côté client

- Catalogue de produits avec recherche et filtres par catégorie, puissance et prix.
- Fiches produit, documents associés, avis et produits mis en avant.
- Panier persistant, favoris et calculateur solaire.
- Création de compte, connexion JWT, récupération et réinitialisation de mot de passe.
- Passage de commande, paiement par Orange Money, Wave ou virement bancaire.
- Tableau de bord, profil, adresses, historique des commandes, notifications et factures.
- Pages de contact, préambule et informations légales.

### Côté administration

- Indicateurs de commandes et de chiffre d'affaires.
- Création, modification, approbation et suppression des produits et catégories.
- Gestion des stocks et alertes de stock faible.
- Gestion des commandes, de leur statut et des paiements.
- Gestion des comptes clients et des messages de contact.
- Mise à jour des informations de D-Solar and Agri utilisées dans les factures et l'interface.

## Architecture

```text
apps/
├── frontend/                 Application Vue 3 (SPA)
│   ├── src/components/        Composants réutilisables
│   ├── src/views/             Pages publiques, client et administration
│   ├── src/services/          Appels HTTP vers l'API
│   └── public/logos/          Logo D-Solar and Agri
└── backend/                  API NestJS
    ├── prisma/               Schéma, migrations et seed PostgreSQL
    └── src/modules/          Modules métier (auth, produits, commandes…)
```

| Couche | Technologies |
| --- | --- |
| Frontend | Vue 3, Vite, TypeScript, Vue Router, Pinia, Tailwind CSS, Axios |
| Backend | NestJS, TypeScript, Prisma ORM, PostgreSQL |
| Authentification | JWT avec jetons d'accès et de rafraîchissement, mots de passe hachés avec Argon2 |
| Médias | Cloudinary |
| Notifications | Journalisation interne et intégration Twilio optionnelle |
| Déploiement | GitHub Actions, LWS/PM2 pour l'API et FTP LWS pour le frontend |

## Installer sur un ordinateur

D-Solar and Agri peut être installée comme une application de bureau depuis son site sécurisé, sans installer Node.js ni PostgreSQL sur l'ordinateur. L'application installée utilise le même compte et les mêmes données que le site. Une connexion Internet reste nécessaire pour le catalogue, les commandes, les paiements et les autres fonctions reliées à l'API.

- **Google Chrome ou Microsoft Edge (Windows, macOS, Linux)** : ouvrez [www.d-solarandagri.com](https://www.d-solarandagri.com), puis choisissez **Installer l’application** dans la navigation du site. Si le bouton n'apparaît pas, utilisez l'icône d'installation de la barre d'adresse ou le menu du navigateur.
- **Microsoft Edge** : le menu **Applications → Installer ce site en tant qu’application** propose également l'installation.
- **Après installation** : ouvrez D-Solar and Agri depuis le menu Démarrer, le Dock ou le lanceur d'applications. Pour supprimer l'application, utilisez le menu de l'application ou celui du navigateur.

La version installée s'ouvre dans sa propre fenêtre. Hors connexion, elle affiche une page qui indique clairement qu'Internet est nécessaire ; le catalogue, les commandes et les données ne sont pas disponibles hors connexion.

## Prérequis

- Node.js **20.11 ou supérieur**
- npm **10 ou supérieur**
- PostgreSQL 16 ou une base PostgreSQL compatible
- Un compte Cloudinary si les administrateurs doivent téléverser des images
- Des identifiants de paiement et Twilio uniquement si ces intégrations sont activées

## Installation locale

### 1. Installer les dépendances

```bash
git clone <url-du-depot>
cd d_solarandagri
npm install
```

### 2. Configurer les variables d'environnement

```bash
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
```

Modifiez au minimum `DATABASE_URL`, `JWT_ACCESS_SECRET` et `JWT_REFRESH_SECRET` dans `apps/backend/.env`. Ne versionnez jamais ce fichier.

### 3. Préparer la base de données

Avec une base PostgreSQL locale démarrée :

```bash
npm --workspace apps/backend run prisma:migrate
npm --workspace apps/backend run prisma:seed
```

La commande de seed crée ou met à jour le compte administrateur à partir des variables `SUPERADMIN_*`. Définissez un mot de passe robuste avant toute utilisation hors développement.

### 4. Démarrer l'application

Ouvrez deux terminaux à la racine du projet :

```bash
# Terminal 1 : API NestJS sur http://localhost:3000
npm run dev:backend

# Terminal 2 : application Vue sur http://localhost:5173
npm run dev:frontend
```

En développement, Vite transfère automatiquement les requêtes commençant par `/api` vers `http://localhost:3000`. Le frontend peut donc utiliser `/api` sans configuration supplémentaire.

## Variables d'environnement

### Backend — `apps/backend/.env`

| Variable | Requise | Description |
| --- | --- | --- |
| `PORT` | Non | Port de l'API. Valeur locale habituelle : `3000`. |
| `DATABASE_URL` | Oui | URL de connexion PostgreSQL. |
| `JWT_ACCESS_SECRET` | Oui | Secret du jeton d'accès JWT. |
| `JWT_REFRESH_SECRET` | Oui | Secret du jeton de rafraîchissement JWT. |
| `JWT_ACCESS_EXPIRES_IN` | Non | Durée du jeton d'accès, par exemple `15m`. |
| `JWT_REFRESH_EXPIRES_IN` | Non | Durée du jeton de rafraîchissement, par exemple `7d`. |
| `SUPERADMIN_*` | Recommandée | Identifiants et profil créés par le seed. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Selon usage | Téléversement sécurisé de médias. |
| `ORANGE_MONEY_*`, `WAVE_API_KEY` | Selon usage | Configuration des moyens de paiement. |
| `FRONTEND_URL` | Recommandée | URL publique du frontend. |
| `TWILIO_*` | Selon usage | Envoi et suivi de notifications SMS. |

### Frontend — `apps/frontend/.env`

| Variable | Description |
| --- | --- |
| `VITE_API_BASE_URL` | Base de l'API. Utilisez `/api` en local avec le proxy Vite, ou l'URL publique complète en production. |
| `VITE_CLOUDINARY_CLOUD_NAME` | Nom du cloud Cloudinary utilisé par l'interface. |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Preset d'upload non signé, si l'upload direct est activé. |

> Les variables préfixées par `VITE_` sont intégrées au navigateur. N'y placez jamais de clé secrète.

## Commandes disponibles

| Commande | Rôle |
| --- | --- |
| `npm run dev:frontend` | Lance Vite en développement. |
| `npm run dev:backend` | Lance NestJS en mode watch. |
| `npm run build` | Compile le backend puis le frontend. |
| `npm run build:frontend` | Vérifie TypeScript et génère `apps/frontend/dist`. |
| `npm run build:backend` | Génère Prisma puis compile NestJS. |
| `npm run start` | Démarre le backend compilé. |
| `npm run migrate:deploy` | Applique les migrations Prisma prévues pour un environnement de déploiement. |
| `npm run docker:build:backend` | Construit l'image Docker du backend. |
| `npm --workspace apps/backend run prisma:generate` | Régénère le client Prisma. |
| `npm --workspace apps/backend run prisma:seed` | Crée ou actualise le superadministrateur. |

## Utilisation

### Accès publics

| URL | Contenu |
| --- | --- |
| `/` | Accueil et calculateur solaire |
| `/products` | Catalogue |
| `/products/:id` | Détail d'un produit |
| `/preambule` | Présentation de l'entreprise |
| `/contact` | Contact |
| `/login`, `/register` | Authentification |

### Espaces protégés

| URL | Accès |
| --- | --- |
| `/dashboard`, `/cart`, `/orders`, `/profile`, `/favorites`, `/notifications` | Client connecté |
| `/admin` et ses sous-pages | Administrateur uniquement |

Les jetons sont ajoutés automatiquement aux requêtes par Axios. En cas d'expiration du jeton d'accès, le frontend tente un rafraîchissement de session ; si celui-ci échoue, l'utilisateur est renvoyé vers la connexion.

## API

L'API est servie sous le préfixe `/api`. Le point de santé est disponible sans authentification :

```bash
curl http://localhost:3000/api/health
```

| Domaine | Endpoints principaux |
| --- | --- |
| Authentification | `POST /api/auth/register`, `/login`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password` |
| Produits | `GET /api/products`, `/api/products/:id`, `/api/products/categories` ; gestion admin sous `/api/products` |
| Commandes | `GET /api/orders/mine`, `POST /api/orders` ; gestion admin sous `/api/orders` |
| Paiements | `GET /api/payments/providers`, `POST /api/payments/initiate`, webhooks sous `/api/payments/webhooks/:provider` |
| Utilisateurs | `GET/PATCH /api/users/me` ; gestion admin sous `/api/users` |
| Avis | `GET /api/reviews/highlights`, `GET/POST /api/reviews/product/:productId` |
| Notifications | `GET /api/notifications/mine`, `PATCH /api/notifications/:id/read` |
| Entreprise | `GET /api/settings/company`, `PATCH /api/settings/company` (admin) |
| Contact | `POST /api/contact` ; lecture admin via `GET /api/contact` |

Les routes administratives et les routes client marquées comme protégées exigent un en-tête `Authorization: Bearer <accessToken>`.

## Base de données

Prisma gère les migrations et les principaux modèles :

- `User` : comptes, rôles et adresses.
- `Product` et `ProductCategoryOption` : catalogue et catégories.
- `Order` et `PaymentTransaction` : commandes et paiements.
- `Review`, `Contact` et `NotificationLog` : interactions et notifications.
- `CompanySettings` : informations légales et bancaires affichées par l'application.
- `PasswordResetToken` : réinitialisation de mot de passe.

Pour créer une migration en développement :

```bash
npm --workspace apps/backend run prisma:migrate -- --name description_de_la_migration
```

N'éditez pas manuellement les fichiers présents dans `apps/backend/prisma/migrations` après leur application en production.

## Déploiement

Le workflow GitHub Actions (`.github/workflows/ci.yml`) s'exécute sur les branches `main` et `master` :

1. Installation des dépendances et audit npm des dépendances de production.
2. Compilation du backend et du frontend.
3. Construction de l'image Docker du backend.
4. Si les secrets LWS sont configurés, application des migrations puis redémarrage de l'API avec PM2.
5. Si les secrets FTP LWS sont configurés, génération puis transfert du frontend.

Avant un déploiement, vérifiez :

- que les secrets de production sont renseignés dans l'environnement d'hébergement ;
- que `VITE_API_BASE_URL` pointe vers l'API publique attendue ;
- que `FRONTEND_URL` correspond au domaine réellement utilisé ;
- que les migrations sont prêtes et qu'une sauvegarde de la base existe ;
- que les identifiants de paiement, Cloudinary et Twilio sont ceux de production.

## Dépannage

### Le login retourne `404` sur `localhost:5173/api/auth/login`

Vérifiez que le backend fonctionne sur le port `3000`, puis redémarrez Vite. La configuration Vite contient un proxy `/api` vers `http://localhost:3000`.

### Le frontend ne peut pas joindre l'API en production

Contrôlez `VITE_API_BASE_URL` au moment du build : les variables Vite sont remplacées pendant la compilation. Recompilez et redéployez le frontend après toute modification.

### Prisma ne se connecte pas

Vérifiez `DATABASE_URL`, la disponibilité de PostgreSQL et l'accès réseau. Après une modification du schéma, exécutez les migrations puis `prisma:generate`.

### Le logo ou le nom précédent apparaît encore

Videz le cache du navigateur et redéployez le frontend. Le logo de référence est `apps/frontend/public/logos/d-solar-and-agri.svg`.

## Bonnes pratiques

- Ne commitez pas les fichiers `.env`, les clés privées ni les jetons d'API.
- Remplacez toutes les valeurs d'exemple avant la production.
- Utilisez des secrets JWT différents et longs pour chaque environnement.
- Exécutez `npm run build` avant de pousser une modification importante.
- Mettez à jour cette documentation lorsque vous ajoutez une intégration, une variable ou une route publique.
