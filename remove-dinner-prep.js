const axios = require('axios');

const API_URL = 'http://localhost:5000/api/tasks';

async function removeDinnerPreparation() {
  console.log('🚀 Suppression de la préparation pour le Dîner...\n');

  try {
    const response = await axios.get(API_URL);
    const tasks = response.data;

    // Trouver la tâche Dîner
    const dinnerTask = tasks.find(t => t.title.toLowerCase().includes('dîner') || t.title.toLowerCase().includes('diner'));

    if (!dinnerTask) {
      console.log('❌ Tâche Dîner non trouvée');
      return;
    }

    console.log(`✅ Tâche trouvée: ${dinnerTask.title} (ID: ${dinnerTask.id})`);
    console.log(`📋 Préparation actuelle: ${dinnerTask.preparationTime} min\n`);

    // Mettre à jour sans préparation
    await axios.put(`${API_URL}/${dinnerTask.id}`, {
      ...dinnerTask,
      preparationTime: 0,
      preparationDescription: null
    });

    console.log('✅ Préparation supprimée avec succès pour le Dîner');
    console.log('ℹ️  La responsabilité de la préparation du dîner incombe au restaurant');
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

removeDinnerPreparation().catch(console.error);
