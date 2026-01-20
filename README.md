# Application de Gestion et Dispatching de Tâches - JOBS 2026

Application web moderne avec React et Node.js pour gérer et dispatcher les tâches de l'événement JOBS 2026.

## 🚀 Technologies

- **Frontend**: React.js
- **Backend**: Node.js + Express
- **Base de données**: SQLite avec Sequelize ORM
- **Upload de fichiers**: Multer
- **Emails**: Nodemailer

## ⚙️ Installation

### 1. Installer les dépendances

```bash
# Installer les dépendances backend
npm install

# Installer les dépendances frontend
cd client
npm install
cd ..
```

Ou tout installer en une commande :
```bash
npm run install-all
```

### 2. Configuration

Le fichier `server/.env` contient la configuration. Par défaut, l'application fonctionne en mode simulation pour les emails.

## 🎯 Démarrage

### Mode développement (frontend + backend)

```bash
npm run dev
```

- Backend: http://localhost:5000
- Frontend: http://localhost:3000

### Backend seul

```bash
npm run server
```

### Frontend seul

```bash
npm run client
```

## 📋 Fonctionnalités

- ✅ Gestion des titulaires (OC / CDM)
- ✅ Gestion des emplacements avec photos
- ✅ Création et gestion des tâches
- ✅ Envoi automatique des plannings par email
- ✅ Interface moderne avec charte graphique #e30719
- ✅ Upload d'images pour les emplacements
- ✅ Statistiques en temps réel

## 🎨 Charte graphique

Couleur principale: #e30719 (rouge JOBS 2026)

## 📧 Configuration des emails

Pour envoyer de vrais emails, modifiez `server/.env` :

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre_email@gmail.com
SMTP_PASS=votre_mot_de_passe_application
```

## 🔧 API Endpoints

- `GET/POST /api/users` - Gestion des titulaires
- `GET/POST /api/locations` - Gestion des emplacements
- `GET/POST /api/tasks` - Gestion des tâches
- `POST /api/email/send/:userId` - Envoi email à un titulaire
- `POST /api/email/send-all` - Envoi emails à tous les titulaires

---

**JOBS 2026** - Système de Gestion et Dispatching de Tâches
