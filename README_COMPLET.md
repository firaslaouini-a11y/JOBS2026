# 📅 JOBS 2026 - Système de Gestion et Dispatching de Tâches

Application complète de gestion et d'affectation de tâches pour l'événement JOBS 2026, avec interface d'administration, envoi automatique d'emails et sauvegarde de données.

## ✨ Fonctionnalités Principales

### 🎯 Gestion des Tâches
- ✅ Création, modification et suppression de tâches
- ✅ Attribution aux titulaires (OC ou CDM)
- ✅ Association avec des emplacements
- ✅ Suivi de statut (En attente, En cours, Terminé, Annulé)
- ✅ Planning par date et heure
- ✅ Validation complète des données

### 👥 Gestion des Titulaires
- ✅ Enregistrement des titulaires avec rôles (OC/CDM)
- ✅ Champs: Nom, Email, Téléphone, Rôle
- ✅ Badges visuels de distinction (OC rouge, CDM bleu)
- ✅ Validation email unique

### 📍 Gestion des Emplacements
- ✅ Création d'emplacements avec photos
- ✅ Informations: Nom, Adresse, Description, Photo
- ✅ Upload de photos (jusqu'à 16MB)
- ✅ Affichage en grille avec images

### 📧 Système d'Emails Automatisés
- ✅ Envoi groupé des plannings à tous les titulaires
- ✅ Emails HTML personnalisés avec couleurs JOBS 2026 (#e30719)
- ✅ Regroupement automatique par date et heure
- ✅ Informations détaillées pour chaque tâche

### 🔐 Panneau d'Administration
- ✅ Authentification sécurisée (mot de passe: JOBS2026)
- ✅ Gestion complète des titulaires et emplacements
- ✅ Suppression en cascade (avec tâches associées)
- ✅ Statistiques détaillées en temps réel
- ✅ **Sauvegarde statique de la base de données**
- ✅ **Export JSON des données complètes**
- ✅ **Export CSV pour Excel**
- ✅ **Réinitialisation complète de la base**
- ✅ Sauvegarde automatique après envoi groupé d'emails

### 📊 Tableaux de Bord
- ✅ Statistiques en temps réel
- ✅ Vue d'ensemble des tâches, titulaires, emplacements
- ✅ Filtrage et tri des données
- ✅ Interface responsive et moderne

## 🚀 Installation et Lancement

### Prérequis
- Node.js 16+ 
- npm ou yarn

### Installation

1. **Installer les dépendances backend:**
```bash
cd "c:\Users\aouin\OneDrive\Bureau\Dispatching JOBS"
npm install
```

2. **Installer les dépendances frontend:**
```bash
cd client
npm install
```

### Lancement

**Terminal 1 - Backend (port 5000):**
```bash
cd "c:\Users\aouin\OneDrive\Bureau\Dispatching JOBS"
node server/index.js
```

**Terminal 2 - Frontend (port 3000):**
```bash
cd client
npm start
```

L'application sera accessible à: **http://localhost:3000**

## 🔧 Configuration

### Configuration Email (.env)
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASS=votre-mot-de-passe
```

### Mot de Passe Admin
Par défaut: **JOBS2026**

## 📁 Structure du Projet

```
Dispatching JOBS/
├── server/                  # Backend Node.js/Express
│   ├── models/             # Modèles Sequelize (User, Location, Task)
│   ├── routes/             # Routes API
│   │   ├── users.js        # Gestion des titulaires
│   │   ├── locations.js    # Gestion des emplacements
│   │   ├── tasks.js        # Gestion des tâches
│   │   ├── email.js        # Service d'envoi d'emails
│   │   └── admin.js        # Routes d'administration
│   ├── uploads/            # Photos des emplacements
│   ├── backups/            # Sauvegardes de la base de données
│   ├── index.js            # Point d'entrée serveur
│   └── database.sqlite     # Base de données SQLite
├── client/                 # Frontend React
│   ├── public/
│   ├── src/
│   │   ├── App.js         # Composant principal
│   │   ├── index.js       # Point d'entrée React
│   │   └── index.css      # Styles CSS
│   └── package.json
├── package.json           # Dépendances backend
├── .env                   # Configuration
└── README.md

```

## 🎨 Fonctionnalités Détaillées

### 1. Création de Tâches
- Formulaire modal avec validation
- Champs obligatoires: Titre, Date, Heure, Emplacement, Titulaire
- Sélection d'emplacement avec liste déroulante
- Sélection de titulaire groupée par rôle (OC/CDM)
- Messages d'erreur clairs et détaillés

### 2. Envoi Groupé d'Emails
1. Cliquez sur **"📧 Envoyer Plannings"**
2. Confirmation avec aperçu
3. **Sauvegarde automatique de la base de données**
4. Envoi des emails à tous les titulaires
5. Notification de succès avec confirmation de sauvegarde

### 3. Panneau Admin
**Accès:**
1. Cliquez sur **"🔐 Admin"** dans la barre de navigation
2. Entrez le mot de passe: **JOBS2026**
3. Accédez aux fonctionnalités avancées

**Onglets disponibles:**
- **💾 Base de données:** Sauvegardes et exports
- **👥 Titulaires:** Gestion complète avec suppressions
- **📍 Emplacements:** Gestion complète avec suppressions

**Actions disponibles:**
- **💾 Créer Sauvegarde SQLite:** Copie complète de la base
- **📄 Exporter JSON:** Export complet en format JSON
- **📊 Exporter CSV:** Export pour Excel/tableurs
- **🗑️ Réinitialiser:** Suppression complète (confirmation requise)

### 4. Sauvegardes Statiques
Les sauvegardes sont créées automatiquement dans `/server/backups/`:
- Format: `jobs2026_backup_YYYY-MM-DD-HH-MM-SS.db`
- Sauvegarde automatique après envoi d'emails
- Sauvegarde manuelle depuis le panneau admin
- Conservation de toutes les données (tâches, titulaires, emplacements)

## 🔒 Sécurité

- Authentification admin par mot de passe
- Validation des données côté serveur
- Confirmation double pour suppressions
- Messages d'erreur sécurisés
- Suppression en cascade pour éviter les orphelins

## 📦 Technologies Utilisées

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **Sequelize** - ORM pour SQLite
- **SQLite** - Base de données
- **Multer** - Upload de fichiers
- **Nodemailer** - Envoi d'emails

### Frontend
- **React 19** - Framework UI
- **Axios** - Client HTTP
- **CSS3** - Styles modernes

## 🎨 Thème Visuel
- Couleur principale: **#e30719** (Rouge JOBS 2026)
- OC Badge: Rouge (#e30719)
- CDM Badge: Bleu (#0d6efd)
- Interface responsive et moderne

## 📝 Workflow Complet

1. **Configuration initiale:**
   - Démarrer backend et frontend
   - Configurer SMTP dans .env (optionnel)

2. **Alimenter la base de données:**
   - Créer des emplacements avec photos
   - Ajouter des titulaires avec emails
   - Créer et affecter des tâches

3. **Envoi des plannings:**
   - Vérifier les affectations
   - Cliquer sur "📧 Envoyer Plannings"
   - **Sauvegarde automatique créée**
   - Emails envoyés à tous les titulaires

4. **Administration:**
   - Se connecter en admin (JOBS2026)
   - Consulter les statistiques
   - Créer des sauvegardes supplémentaires
   - Exporter les données si nécessaire

## ⚠️ Notes Importantes

- Les emails nécessitent une configuration SMTP valide
- Mode démo disponible sans configuration email
- Les sauvegardes sont stockées localement dans `/server/backups/`
- La réinitialisation de la base est **irréversible**
- Utilisez les exports JSON/CSV avant toute réinitialisation

## 🐛 Résolution de Problèmes

**Port déjà utilisé:**
```bash
Stop-Process -Name node -Force
```

**Base de données corrompue:**
- Utiliser une sauvegarde du dossier `/server/backups/`
- Ou réinitialiser complètement depuis le panneau admin

**Erreurs de création:**
- Vérifier que tous les champs obligatoires sont remplis
- Vérifier que les emails sont uniques pour les titulaires
- Consulter la console du navigateur pour détails

## 📞 Support

Pour toute question ou problème:
- Consulter les messages d'erreur détaillés dans l'interface
- Vérifier les logs du serveur backend
- Consulter la console du navigateur (F12)

---

**© 2026 JOBS 2026 - Système de Gestion et Dispatching de Tâches**

*Développé avec ❤️ pour l'événement JOBS 2026*
