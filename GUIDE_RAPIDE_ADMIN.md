# 🚀 GUIDE RAPIDE - NOUVELLES FONCTIONNALITÉS ADMIN

## ✨ CE QUI A ÉTÉ AJOUTÉ

### 1. Police Montserrat
Toute l'application utilise maintenant la police **Montserrat** (moderne et professionnelle).

### 2. Interface Admin - Gestion des Utilisateurs

---

## 📖 COMMENT UTILISER

### ÉTAPE 1 : Se connecter en Admin
```
1. Ouvrir l'application : http://localhost:3000
2. Cliquer sur le bouton : 🔐 Admin
3. Entrer le mot de passe : JOBS2026
4. Cliquer sur "Se connecter"
```

### ÉTAPE 2 : Accéder à la gestion des utilisateurs
```
1. Cliquer sur l'onglet : 🔐 Administration
2. Cliquer sur : 👥 Titulaires (99)
```

---

## ✅ FONCTIONNALITÉS DISPONIBLES

### 🆕 Ajouter un Utilisateur

**Bouton :** `➕ Ajouter Utilisateur`

**Champs à remplir :**
- ✏️ **Nom complet** : Prénom Nom (obligatoire)
- 📧 **Email** : email@jetunisie.com (obligatoire)
- 📱 **Téléphone** : +216 XX XXX XXX (optionnel)
- 🎭 **Rôle** : OC ou CDM (obligatoire)
- 👑 **Position** : Président, VP, etc. (optionnel)

**Exemple :**
```
Nom     : Firas Aouini
Email   : firas.aouini@jetunisie.com
Tél     : +216 20 123 456
Rôle    : OC
Position: VP Marketing
```

**Action :** Cliquer sur `✅ Ajouter l'utilisateur`

---

### ✏️ Modifier un Utilisateur

**Étapes :**
1. Dans le tableau, trouver l'utilisateur
2. Cliquer sur `✏️ Modifier`
3. Les champs deviennent éditables :
   - Nom
   - Email
   - Téléphone
   - Rôle (OC/CDM)
   - Position
4. Modifier les informations
5. Cliquer sur `✅ Sauver` ou `❌ Annuler`

---

### 🔄 Changer le Rôle

**Cas d'usage :** Transformer un OC en CDM (ou vice-versa)

**Étapes :**
1. Cliquer sur `✏️ Modifier` à côté de l'utilisateur
2. Dans la colonne "Rôle", sélectionner :
   - `OC` (Organisateur)
   - `CDM` (Chef de Mission)
3. Cliquer sur `✅ Sauver`

---

### 👑 Attribuer une Position de Leadership

**Positions disponibles :**
```
• Président / Présidente
• Vice-Président / Vice-Présidente
• Secrétaire Général / Secrétaire Générale
• Trésorier / Trésorière
• VP Qualité
• VP Communication
• VP Relations Internationales
• VP Développement
• VP Événements
• VP Marketing
• VP Logistique
• Responsable IT
• Responsable RH
```

**Étapes :**
1. Cliquer sur `✏️ Modifier`
2. Dans la colonne "Position", choisir une position
3. Ou choisir "Aucune position" pour retirer
4. Cliquer sur `✅ Sauver`

**Résultat :** L'utilisateur apparaîtra dans la section "Membres avec Positions de Leadership" avec une card spéciale 👑.

---

### 🗑️ Supprimer un Utilisateur

**⚠️ ATTENTION :** Cette action supprime aussi toutes les tâches associées !

**Étapes :**
1. Cliquer sur `🗑️` à côté de l'utilisateur
2. Confirmer la suppression

---

## 👑 VUE DES POSITIONS DE LEADERSHIP

En bas de la page, vous verrez une section spéciale :

**"👑 Membres avec Positions de Leadership"**

Affiche des **cards visuelles** pour chaque membre ayant une position :
```
┌─────────────────────────────┐
│ 👑 Président                │
│ Ayoub Tabani                │
│ [OC]                        │
└─────────────────────────────┘
```

---

## 📊 INFORMATIONS AFFICHÉES

### Dans l'en-tête
- Total d'utilisateurs
- Nombre d'OCs
- Nombre de CDMs

### Dans le tableau
| Colonne | Description |
|---------|-------------|
| ID | Numéro d'identification |
| Nom | Nom complet de l'utilisateur |
| Email | Adresse email |
| Téléphone | Numéro de téléphone |
| Rôle | Badge OC (rouge) ou CDM (bleu) |
| Position | Badge jaune si position de leadership |
| Tâches | Nombre de tâches assignées |
| Actions | Modifier ou Supprimer |

---

## 🎨 CODE COULEUR

- **🔴 Badge OC** : Rouge (#e30719)
- **🔵 Badge CDM** : Bleu
- **👑 Position** : Fond jaune avec icône couronne
- **✅ Bouton Sauver** : Vert
- **✏️ Bouton Modifier** : Bleu
- **🗑️ Bouton Supprimer** : Rouge

---

## 💡 EXEMPLES D'UTILISATION

### Exemple 1 : Ajouter un nouveau OC
```
1. Cliquer sur "➕ Ajouter Utilisateur"
2. Nom : Mohamed Ali
3. Email : mohamed.ali@jetunisie.com
4. Rôle : OC
5. Position : (laisser vide)
6. Cliquer sur "✅ Ajouter l'utilisateur"
```

### Exemple 2 : Promouvoir quelqu'un VP Marketing
```
1. Trouver l'utilisateur dans le tableau
2. Cliquer sur "✏️ Modifier"
3. Position : Sélectionner "VP Marketing"
4. Cliquer sur "✅ Sauver"
```

### Exemple 3 : Changer un CDM en OC
```
1. Trouver le CDM dans le tableau
2. Cliquer sur "✏️ Modifier"
3. Rôle : Sélectionner "OC"
4. Cliquer sur "✅ Sauver"
```

### Exemple 4 : Retirer une position
```
1. Trouver l'utilisateur
2. Cliquer sur "✏️ Modifier"
3. Position : Sélectionner "Aucune position"
4. Cliquer sur "✅ Sauver"
```

---

## 🔒 SÉCURITÉ

- Seuls les administrateurs peuvent accéder à ces fonctionnalités
- Mot de passe requis : **JOBS2026**
- Confirmation requise avant suppression
- Validation email automatique

---

## ⚡ RACCOURCIS

| Action | Raccourci |
|--------|-----------|
| Annuler modification | Cliquer sur ❌ Annuler |
| Sauver modification | Cliquer sur ✅ Sauver |
| Fermer formulaire ajout | Cliquer sur ❌ Annuler |
| Supprimer | Cliquer sur 🗑️ |

---

## 🎯 CHECKLIST RAPIDE

Avant d'utiliser les fonctionnalités :

- [ ] Serveur backend démarré (port 5000)
- [ ] Application React démarrée (port 3000)
- [ ] Connecté en tant qu'admin
- [ ] Dans l'onglet "👥 Titulaires"

---

## 🐛 PROBLÈMES FRÉQUENTS

### Le bouton "Ajouter Utilisateur" ne fonctionne pas
→ Vérifier que vous êtes bien connecté en admin

### Les modifications ne se sauvent pas
→ Vérifier que le serveur backend est bien démarré

### L'email est rejeté
→ S'assurer que le format est valide (ex: nom@jetunisie.com)

### Les positions ne s'affichent pas
→ Rafraîchir la page (F5)

---

## 📞 BESOIN D'AIDE ?

1. Consulter la documentation complète : `MODIFICATIONS_ADMIN.md`
2. Vérifier les logs du serveur
3. Ouvrir la console du navigateur (F12)

---

**Interface conçue avec ❤️ pour JOBS 2026**
**Utilisant la police Montserrat pour un design moderne**
