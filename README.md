# ☀️ SolarMarket - Plateforme E-Commerce d'Équipements Solaires

Bienvenue sur la documentation complète de **SolarMarket**, une solution moderne de commerce électronique spécialisée dans la vente d'équipements solaires (panneaux, batteries, onduleurs, kits complets). L'application propose une expérience utilisateur premium, conçue avec les technologies web les plus récentes.

---

## 🎯 Fonctionnalités Principales

### Pour les Clients
- **Catalogue Dynamique :** Vue grille ou liste, filtrage avancé (prix, puissance, catégorie), barre de recherche plein texte et gestion des erreurs de chargement.
- **Panier et Caisse (Checkout) :** Gestion des quantités, calcul des totaux, intégration de multiples moyens de paiement (Orange Money, Wave, Carte Bancaire).
- **Liste de Souhaits (Favoris) :** Ajout de produits en favoris, sauvegardés localement.
- **Compte & Profil :** Espace personnel avec mise à jour du profil, vue sur l'historique des commandes, et factures.
- **Système d'Avis :** Évaluation des produits (étoiles et commentaires) visible par la communauté.
- **Calculateur Solaire :** Outil interactif permettant au client d'estimer ses besoins électriques et de se voir recommander des produits.

### Pour l'Administrateur
- **Console Centralisée :** Un tableau de bord unique (`/admin`) réunissant l'inventaire, les commandes et les utilisateurs.
- **Gestion de l'Inventaire :** Création, modification, suppression de produits, avec upload d'images vers Cloudinary via le backend.
- **Gestion des Commandes :** Vue détaillée d'une commande (produits, montants, adresses) et changement de son statut (En attente, Payée, Expédiée, Livrée).
- **Gestion des Utilisateurs :** Vue sur tous les inscrits (clients et autres administrateurs).

---

## 🛠️ Stack Technique

### Frontend (Application Client)
- **Framework :** Vue 3 (Composition API) + Vite
- **Routage :** Vue Router (protégé par navigation guards)
- **Gestion d'État :** Pinia
- **Stylisation :** Tailwind CSS + Lucide Icons (SVG)
- **Requêtes HTTP :** Axios (intercepteurs pour gestion des JWT)
- **Localisation :** `apps/frontend`

### Backend (API REST)
- **Framework :** NestJS (TypeScript)
- **Base de données :** PostgreSQL
- **ORM :** Prisma
- **Authentification :** JWT (Access Tokens, Refresh Tokens) et Guards
- **Stockage Médias :** Cloudinary
- **Localisation :** `apps/backend`

---

## 🚀 Guide de Déploiement

Le code est **100% prêt pour la production**. Voici les instructions pour déployer l'architecture séparément :

### 1. Déploiement du Backend sur Render (render.com)
1. Créez un **Web Service** sur Render.
2. Reliez votre dépôt GitHub.
3. Configurez les paramètres suivants :
   - **Root Directory :** `apps/backend`
   - **Environment :** `Node`
   - **Build Command :** `npm install && npm run prisma:generate && npm run build`
   - **Start Command :** `npm run start`
4. Ajoutez vos **Variables d'Environnement** (`.env`) dans l'interface Render :
   - `DATABASE_URL` (Votre base PostgreSQL, par exemple Neon)
   - `JWT_SECRET`, `JWT_REFRESH_SECRET`
   - `FRONTEND_URL` (L'URL que vous obtiendrez sur Vercel, ex: `https://solarmarket.vercel.app`)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
5. Sauvegardez et laissez Render déployer votre API !

### 2. Déploiement du Frontend sur Vercel (vercel.com)
*(Note : un fichier `vercel.json` a été inclus pour rediriger les requêtes vers `index.html` pour le fonctionnement en mode SPA de Vue Router).*
1. Créez un **New Project** sur Vercel.
2. Importez votre dépôt GitHub.
3. Configurez les paramètres :
   - **Framework Preset :** Vite (ou Vue.js)
   - **Root Directory :** `apps/frontend`
   - **Build Command :** `npm run build`
   - **Output Directory :** `dist`
4. Ajoutez votre **Variable d'Environnement** :
   - `VITE_API_URL` : *URL de votre backend Render* (ex: `https://votre-backend-render.onrender.com/api`)
5. Déployez !

---

## 💻 Installation & Lancement en local

Si vous souhaitez exécuter le projet sur votre machine pour le modifier :

### Prérequis
- Node.js (v18 ou +)
- PostgreSQL installé localement ou une base distante (comme Neon)

### Étapes
1. **Cloner et installer :**
   ```bash
   npm install
   ```

2. **Variables d'environnement :**
   Copiez les fichiers d'exemple :
   ```bash
   cp apps/backend/.env.example apps/backend/.env
   cp apps/frontend/.env.example apps/frontend/.env
   ```
   *Pensez à remplir le `.env` du backend avec une URL PostgreSQL valide.*

3. **Base de données (Backend) :**
   ```bash
   cd apps/backend
   npx prisma migrate dev
   npx prisma generate
   ```

4. **Lancement :**
   Ouvrez deux terminaux à la racine de votre projet :
   - Terminal 1 (Backend) : `npm run dev:backend`
   - Terminal 2 (Frontend) : `npm run dev:frontend`

L'application est maintenant disponible sur `http://localhost:5173` et l'API sur `http://localhost:3000/api`.

---
*Conçu avec soin pour dynamiser la transition énergétique en Afrique.* ⚡🌍
