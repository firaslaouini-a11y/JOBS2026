const axios = require('axios');

const API_URL = 'http://localhost:5000/api/users';

// Liste des utilisateurs à mettre à jour avec leurs postes et rôles
const usersToUpdate = [
  { email: 'firas.laouini@jetunisie.com', position: 'Responsable événementiel', role: 'Bureau exécutif' },
  { email: 'adem.jaouadi@jetunisie.com', position: 'Responsable SI', role: 'Bureau exécutif' },
  { email: 'mohamed.lahiani@jetunisie.com', position: 'Responsable audit', role: 'Bureau exécutif' },
  { email: 'rayen.tarhouni@jetunisie.com', position: 'Responsable Conseil', role: 'Bureau exécutif' },
  { email: 'emna.ezzaouia@jetunisie.com', position: 'Responsable expansion et intégration', role: 'Bureau exécutif' },
  { email: 'ayoub.tabani@jetunisie.com', position: 'Président', role: 'Bureau exécutif' },
  { email: 'oumayma.koutini@jetunisie.com', position: 'Secrétaire Générale', role: 'Bureau exécutif' },
  { email: 'houssem.hkiri@jetunisie.com', position: 'Trésorier', role: 'Bureau exécutif' },
  { email: 'ghofrane.saadallah@jetunisie.com', position: 'Responsable Affaires étrangères', role: 'Bureau exécutif' }
];

async function updateUserPositions() {
  console.log('🚀 Mise à jour des postes des utilisateurs...\n');

  // Récupérer tous les utilisateurs
  const response = await axios.get(API_URL);
  const allUsers = response.data;

  let updateCount = 0;

  for (const userUpdate of usersToUpdate) {
    // Trouver l'utilisateur par email
    const user = allUsers.find(u => u.email.toLowerCase() === userUpdate.email.toLowerCase());
    
    if (user) {
      try {
        // Mettre à jour l'utilisateur
        await axios.put(`${API_URL}/${user.id}`, {
          name: user.name,
          email: user.email,
          role: userUpdate.role || user.role,
          position: userUpdate.position
        });
        console.log(`✅ ${user.name} - ${userUpdate.position} (${userUpdate.role || user.role})`);
        updateCount++;
      } catch (error) {
        console.error(`❌ Erreur pour ${user.name}:`, error.response?.data?.message || error.message);
      }
    } else {
      console.log(`⚠️  Utilisateur non trouvé: ${userUpdate.email}`);
    }

    // Petite pause
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log(`\n🎉 Mise à jour terminée : ${updateCount}/${usersToUpdate.length} postes mis à jour`);
}

updateUserPositions().catch(console.error);
