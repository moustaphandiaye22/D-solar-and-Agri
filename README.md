# ☀️ SVelox Energie  - Plateforme E-Commerce d'Équipements Solaires

Bienvenue sur la documentation de **Velox energy**, une solution full-stack moderne de commerce électronique spécialisée dans la transition énergétique. Nous proposons une plateforme complète pour la vente d'équipements solaires (panneaux, batteries, onduleurs, kits) avec une expérience utilisateur fluide et une administration robuste.

---

## 💎 Fonctionnalités Clés

### 👤 Espace Client
- **Catalogue Intelligent :** Recherche plein texte, filtrage par puissance (Wattage), catégorie et prix.
- **Expérience Achat :** Panier dynamique avec persistance, système de favoris (Wishlist) et checkout sécurisé.
- **Paiements Multiples :** Intégration de solutions locales et internationales (Orange Money, Wave, Carte Bancaire).
- **Interactivité :** 
  - **Calculateur Solaire :** Estimez vos besoins énergétiques et obtenez des recommandations personnalisées.
  - **Avis & Notes :** Système de feedback communautaire pour chaque produit.
  - **Formulaire de Contact :** Support client intégré avec validation en temps réel et stockage en base de données.
- **Profil Utilisateur :** Historique complet des commandes, gestion des informations personnelles et téléchargement de factures.

### 🔐 Console Administrateur (`/admin`)
- **Dashboard Analytique :** Vue d'ensemble des revenus, du nombre de commandes et de la croissance des utilisateurs.
- **Gestion de l'Inventaire :** CRUD complet des produits avec upload d'images optimisé via Cloudinary.
- **Suivi des Commandes :** Gestion fine du cycle de vie des commandes (En attente, Payée, Expédiée, Livrée, Annulée).
- **Gestion des Utilisateurs :** Contrôle des accès et visibilité sur la base client.

---

## 🛠️ Stack Technique

### Frontend (Application SPA)
- **Framework :** Vue 3 (Composition API) + Vite
- **State Management :** Pinia
- **Styling :** Tailwind CSS + Lucide Icons
- **Routage :** Vue Router (avec Guards de protection)
- **HTTP :** Axios (Gestion des intercepteurs JWT)

### Backend (Architecture API)
- **Framework :** NestJS (TypeScript)
- **Base de Données :** PostgreSQL (via Prisma ORM)
- **Sécurité :** Authentification JWT (Access & Refresh Tokens), Bcrypt pour le hachage.
- **Stockage Médias :** Intégration Cloudinary API.

---

## 🌐 Déploiement & CI/CD

Le projet est entièrement automatisé pour la production.

### Pipeline CI/CD (`.github/workflows/ci.yml`)
- **Validation :** Build automatique du Frontend et du Backend à chaque commit.
- **Déploiement Backend :** Hébergé sur **Render** (synchronisé avec la branche `main`).
- **Déploiement Frontend :** Hébergé sur **Vercel** (optimisé pour Vue.js).

### Variables d'Environnement Clés
| Variable | Usage |
| :--- | :--- |
| `DATABASE_URL` | Connexion PostgreSQL (ex: Neon DB) |
| `JWT_SECRET` | Signature des tokens de sécurité |
| `VITE_API_URL` | Point d'entrée de l'API pour le frontend |
| `CLOUDINARY_URL` | Stockage des images produits |
| `TWILIO_ACCOUNT_SID` | Identifiant du compte Twilio pour l'envoi SMS |
| `TWILIO_AUTH_TOKEN` | Jeton secret Twilio |
| `TWILIO_FROM_PHONE` | Numéro Twilio actif utilisé comme expéditeur SMS |
| `TWILIO_STATUS_CALLBACK_URL` | URL publique du webhook de statut SMS (`/api/notifications/twilio/status`) |

---

## 💻 Installation Locale

### 1. Prérequis
- Node.js (v18+)
- PostgreSQL (Local ou Cloud)

### 2. Configuration
```bash
# Installation des dépendances
npm install

# Configuration des environnements
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
```

### 3. Initialisation DB
```bash
cd apps/backend
npx prisma migrate dev
npx prisma generate
```

### 4. Lancement
- **Backend :** `npm run dev:backend`
- **Frontend :** `npm run dev:frontend`

---

## 🛡️ Qualité & Design
- **Architecture :** Respect des principes SOLID et modularité NestJS.
- **UX Premium :** Design moderne, page 404 personnalisée, toasts de notification et transitions fluides.
- **SEO :** Structure sémantique HTML5 et balisage optimisé.

---
*SolarMarket - Propulser l'énergie propre à travers le Sénégal et l'Afrique.* ⚡🌍

## 📚 Documentation API
Les endpoints de l'API sont documentés avec Swagger. Accédez à `/api/docs` lorsque le backend est en cours d'exécution.

## 🧪 Tests
Pour exécuter les tests :
```bash
# Tests unitaires du backend
npm run test:backend

# Tests unitaires du frontend
npm run test:frontend
```

## 🤝 Contribuer
Les contributions sont les bienvenues ! Veuillez lire notre [guide de contribution](CONTRIBUTING.md) pour plus de détails.

## 📄 Licence
Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour plus de détails.
