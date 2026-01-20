const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function reassignTasks() {
  console.log('🚀 Réassignation des tâches d\'Anaghim vers Firas Laouini...\n');

  try {
    // Récupérer tous les utilisateurs
    const usersResponse = await axios.get(`${API_URL}/users`);
    const users = usersResponse.data;

    // Trouver Anaghim (Mecherguianaghim)
    const anaghim = users.find(u => u.email === 'mecherguianaghim@gmail.com');
    
    // Trouver Firas Laouini
    const firas = users.find(u => u.email === 'aouinifiras78@gmail.com');

    if (!anaghim) {
      console.log('❌ Anaghim non trouvé');
      return;
    }

    if (!firas) {
      console.log('❌ Firas Laouini non trouvé');
      return;
    }

    console.log(`✅ Anaghim trouvé: ${anaghim.name} (ID: ${anaghim.id})`);
    console.log(`✅ Firas trouvé: ${firas.name} (ID: ${firas.id})\n`);

    // Récupérer toutes les tâches
    const tasksResponse = await axios.get(`${API_URL}/tasks`);
    const tasks = tasksResponse.data;

    // Filtrer les tâches assignées à Anaghim
    const anaghimTasks = tasks.filter(t => t.assignedToId === anaghim.id);

    console.log(`📋 ${anaghimTasks.length} tâche(s) assignée(s) à ${anaghim.name}\n`);

    if (anaghimTasks.length === 0) {
      console.log('⚠️  Aucune tâche à réassigner');
      return;
    }

    let updateCount = 0;

    for (const task of anaghimTasks) {
      try {
        await axios.put(`${API_URL}/tasks/${task.id}`, {
          ...task,
          assignedToId: firas.id
        });
        
        console.log(`✅ ${task.title} → réassignée à ${firas.name}`);
        updateCount++;
        
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        console.error(`❌ Erreur pour ${task.title}:`, error.message);
      }
    }

    console.log(`\n🎉 Réassignation terminée : ${updateCount}/${anaghimTasks.length} tâches réassignées à ${firas.name}`);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

reassignTasks().catch(console.error);
