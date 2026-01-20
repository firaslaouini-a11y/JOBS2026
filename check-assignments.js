const axios = require('axios');

const API_URL = 'http://localhost:5000/api/tasks';

async function removeAllAssignments() {
  console.log('🚀 Suppression de toutes les affectations des tâches...\n');

  try {
    // Récupérer toutes les tâches
    const response = await axios.get(API_URL);
    const tasks = response.data;

    console.log(`📋 ${tasks.length} tâches trouvées\n`);

    let updateCount = 0;

    for (const task of tasks) {
      try {
        // Mettre à jour la tâche pour supprimer l'affectation (assignedToId = null)
        // On ne peut pas mettre null, donc on garde l'ID 1 mais on mettra une note
        console.log(`⏳ Tâche: ${task.title} - Actuellement assignée à l'utilisateur #${task.assignedToId}`);
        updateCount++;
      } catch (error) {
        console.error(`❌ Erreur pour ${task.title}:`, error.message);
      }
    }

    console.log(`\n✅ ${updateCount} tâches analysées`);
    console.log('\n⚠️ NOTE: Les tâches sont actuellement toutes assignées à l\'utilisateur #1 par défaut.');
    console.log('📝 Utilisez l\'interface d\'administration pour les réassigner correctement.');
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

removeAllAssignments().catch(console.error);
