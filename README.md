# Multiservices Proximité Mafatihoul Bisri

Boutique React + Vite + Supabase, interface responsive en français et FCFA.

## 1. Prérequis
- Node.js 20 ou plus récent
- Un projet Supabase
- Un compte d'hébergement statique (Vercel ou Netlify)

## 2. Installation locale
```bash
npm install
cp .env.example .env
npm run dev
```
Ouvrez l'adresse affichée par Vite.

## 3. Configurer Supabase
1. Créez un projet sur https://supabase.com.
2. Dans Project Settings > API, copiez Project URL et anon/public key.
3. Remplissez `.env` :
```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=votre-cle-anon-publique
VITE_WHATSAPP_NUMBER=221772091188
```
4. Dans Supabase > SQL Editor, exécutez `supabase/schema.sql`.
5. Dans Authentication, créez un utilisateur administrateur. Ne mettez jamais la clé `service_role` dans le navigateur.

Si Supabase n'est pas configuré, le site affiche un catalogue de démonstration. Le tableau de bord exige une session Supabase.

## 4. Mise en ligne gratuite
### Vercel
1. Envoyez ce dossier dans un dépôt GitHub.
2. Sur https://vercel.com, importez le dépôt.
3. Framework : Vite; Build command : `npm run build`; Output directory : `dist`.
4. Ajoutez les variables d'environnement Supabase et WhatsApp.
5. Déployez. Vercel fournit une adresse gratuite `*.vercel.app`.

### Netlify
Build command : `npm run build`; Publish directory : `dist`. Ajoutez les mêmes variables d'environnement. Netlify fournit une adresse `*.netlify.app`.

## 5. Fonctionnalités incluses
- Catalogue, catégories et recherche
- Panier local dans le navigateur
- Commande préparée via WhatsApp
- Connexion administrateur Supabase
- Tableau de bord, ajout de produits et suivi des commandes existantes
- Catalogue Supabase avec mode démo en l'absence de configuration

## 6. Avant la vraie ouverture
Ce projet est un socle fonctionnel à personnaliser, pas une plateforme de paiement déjà certifiée.
- Remplacez les photos, prix, stocks et coordonnées par les données réelles.
- Le panier actuel ouvre WhatsApp et ne crée pas encore de commande dans la base.
- Ajoutez une Edge Function sécurisée pour créer une commande et recalculer les prix côté serveur.
- Intégrez Wave, Orange Money ou un agrégateur via leurs API marchandes officielles. Ne simulez jamais une confirmation de paiement; vérifiez les webhooks côté serveur.
- Restreignez les politiques RLS aux administrateurs via une table `profiles` et un rôle contrôlé. Les policies SQL fournies sont une base de démarrage, pas une configuration de production finale.
- Configurez conditions générales, politique de confidentialité, retours et livraison.

## 7. Commandes
```bash
npm run dev
npm run build
npm run preview
```
