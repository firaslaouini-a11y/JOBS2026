const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function checkData() {
  try {
    console.log('🔍 Vérification des données...\n');
    
    // Vérifier les utilisateurs
    const usersRes = await axios.get(`${API_URL}/users`);
    const users = usersRes.data;
    
    console.log(`📊 Nombre total d'utilisateurs: ${users.length}`);
    console.log(`   - OCs: ${users.filter(u => u.role === 'OC').length}`);
    console.log(`   - CDMs: ${users.filter(u => u.role === 'CDM').length}`);
    
    // Vérifier les utilisateurs avec positions
    const usersWithPosition = users.filter(u => u.position);
    console.log(`\n👑 Utilisateurs avec position de leadership: ${usersWithPosition.length}`);
    usersWithPosition.forEach(u => {
      console.log(`   - ${u.name} (${u.position}): ${u.email}`);
    });
    
    // Vérifier quelques exemples d'emails
    console.log('\n📧 Exemples d\'utilisateurs (premiers 10):');
    users.slice(0, 10).forEach(u => {
      console.log(`   - ${u.name} (${u.role}): ${u.email}`);
    });
    
    // Vérifier les tâches
    const tasksRes = await axios.get(`${API_URL}/tasks`);
    const tasks = tasksRes.data;
    console.log(`\n📋 Nombre de tâches: ${tasks.length}`);
    
    // Vérifier les transitions
    const transitionsRes = await axios.get(`${API_URL}/transitions`);
    const transitions = transitionsRes.data;
    console.log(`🔄 Nombre de transitions: ${transitions.length}`);
    
    // Vérifier les emplacements
    const locationsRes = await axios.get(`${API_URL}/locations`);
    const locations = locationsRes.data;
    console.log(`📍 Nombre d'emplacements: ${locations.length}\n`);
    
    // Vérifier si des données sont manquantes
    const usersWithoutEmail = users.filter(u => !u.email);
    const usersWithoutRole = users.filter(u => !u.role);
    
    if (usersWithoutEmail.length > 0) {
      console.log(`⚠️  ${usersWithoutEmail.length} utilisateurs sans email!`);
    }
    
    if (usersWithoutRole.length > 0) {
      console.log(`⚠️  ${usersWithoutRole.length} utilisateurs sans rôle!`);
    }
    
    if (usersWithoutEmail.length === 0 && usersWithoutRole.length === 0) {
      console.log('✅ Toutes les données sont présentes et correctes!');
    }
    
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    if (error.response) {
      console.error('Détails:', error.response.data);
    }
  }
}

checkData();
