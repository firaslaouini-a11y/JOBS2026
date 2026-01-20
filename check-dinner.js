const axios = require('axios');

const API_URL = 'http://localhost:5000/api/tasks';

async function checkDinner() {
  try {
    const response = await axios.get(API_URL);
    const tasks = response.data;
    
    const dinnerTask = tasks.find(t => 
      t.title.toLowerCase().includes('dîner') || 
      t.title.toLowerCase().includes('diner')
    );
    
    if (dinnerTask) {
      console.log('🍽️  Tâche Dîner trouvée:');
      console.log('- ID:', dinnerTask.id);
      console.log('- Titre:', dinnerTask.title);
      console.log('- Temps de préparation:', dinnerTask.preparationTime, 'minutes');
      console.log('- Description préparation:', dinnerTask.preparationDescription);
      
      if (dinnerTask.preparationTime === 0 || dinnerTask.preparationTime === null) {
        console.log('\n✅ La préparation a été supprimée avec succès!');
      } else {
        console.log('\n❌ La préparation est toujours présente');
      }
    } else {
      console.log('❌ Tâche Dîner non trouvée');
    }
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

checkDinner();
