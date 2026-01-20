const axios = require('axios');

const API_URL = 'http://localhost:5000/api/users';

async function updateFirasEmail() {
  console.log('🚀 Mise à jour de l\'email de Firas...\n');

  try {
    // Récupérer tous les utilisateurs
    const response = await axios.get(API_URL);
    const users = response.data;

    // Trouver Firas Laouini
    const firas = users.find(u => u.email === 'firas.laouini@jetunisie.com');

    if (!firas) {
      console.log('❌ Firas Laouini non trouvé avec l\'email firas.laouini@jetunisie.com');
      return;
    }

    console.log(`✅ Firas trouvé: ${firas.name} (ID: ${firas.id})`);
    console.log(`📧 Email actuel: ${firas.email}`);
    console.log(`📧 Nouveau email: aouinifiras78@gmail.com\n`);

    // Mettre à jour l'email
    await axios.put(`${API_URL}/${firas.id}`, {
      name: firas.name,
      email: 'aouinifiras78@gmail.com',
      role: firas.role,
      position: firas.position,
      phone: firas.phone
    });

    console.log('✅ Email mis à jour avec succès !');
  } catch (error) {
    console.error('❌ Erreur:', error.response?.data?.message || error.message);
  }
}

updateFirasEmail().catch(console.error);
