# 🛍️ Abayas-Vente

**Abayas-Vente** est une application web dédiée à la présentation et à la vente d'abayas.
Elle offre une interface moderne et intuitive permettant aux utilisateurs de découvrir les différents modèles disponibles et de consulter leurs informations.

## 🌐 Application en ligne

🚀 **Accéder à l'application :**
👉 https://abayas-vente.vercel.app/

## ✨ Fonctionnalités

- 🛍️ Catalogue relié à l'API : recherche, filtres (catégorie, tailles, couleurs, prix), tri, pagination
- 👗 Fiche produit avec stock par taille et couleur, galerie, avis clients et favoris
- 🛒 Panier conservé même sans compte (et après actualisation)
- 🚚 Commande en 3 étapes : 58 wilayas, frais de livraison réels, code promo vérifié par le serveur
- 💳 Paiement à la livraison, par virement ou par carte CIB / Edahabia (Chargily Pay, si activé côté API)
- 📦 Espace client : suivi de commande étape par étape, numéro de suivi, adresses, favoris, profil
- 🔑 Mot de passe oublié par e-mail
- 🌐 Site en français et en arabe (lecture de droite à gauche)
- ⚙️ Administration : statistiques exactes par période, commandes (statuts, suivi, export CSV), produits
  (variantes, plusieurs images), clients, codes promo, tarifs de livraison, modération des avis
- 📱 Interface responsive, vraies adresses de pages (partage de liens, bouton Retour)

## 🚀 Lancer le projet en local

Prérequis : **Node.js 18+** et le backend [AbayasVente](https://github.com/wissal-code07/AbayasVente) démarré.

- **Windows** : double-cliquez sur `demarrer.bat`
- **macOS / Linux** : `./demarrer.sh`

Ou à la main :

```bash
npm install
cp .env.example .env.local   # facultatif : URL de l'API (défaut http://127.0.0.1:8000/api)
npm run dev                  # http://localhost:5173
```

Autres commandes : `npm run build` (version de production), `npm run lint` (vérification du code).

## 🛠️ Technologies utilisées

* **React 18** et **React Router**
* **Vite**
* **Axios**
* **Vercel** — déploiement (`vercel.json` redirige toutes les pages vers l'application)

Sur Vercel, définissez la variable `VITE_API_URL` avec l'adresse de l'API (par ex. `https://votre-api.onrender.com/api`).
