const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function verifyData() {
  try {
    console.log('\n📊 VÉRIFICATION DES DONNÉES\n');
    
    // Vérifier les utilisateurs
    const usersRes = await axios.get(`${API_URL}/users`);
    const users = usersRes.data;
    console.log(`✅ Utilisateurs: ${users.length} total`);
    console.log(`   - OCs: ${users.filter(u => u.role === 'OC').length}`);
    console.log(`   - CDMs: ${users.filter(u => u.role === 'CDM').length}`);
    console.log(`   - Avec email: ${users.filter(u => u.email).length}`);
    console.log(`   - Avec position: ${users.filter(u => u.position).length}`);
    
    // Afficher quelques exemples
    console.log('\n📧 Exemples d\'utilisateurs:');
    users.slice(0, 5).forEach(u => {
      console.log(`   ${u.name} - ${u.email} - ${u.role} ${u.position ? `(${u.position})` : ''}`);
    });
    
    // Vérifier les emplacements
    const locationsRes = await axios.get(`${API_URL}/locations`);
    const locations = locationsRes.data;
    console.log(`\n✅ Emplacements: ${locations.length} total`);
    locations.forEach(loc => {
      console.log(`   📍 ${loc.name} ${loc.address ? `- ${loc.address}` : ''}`);
    });
    
    // Vérifier les tâches
    const tasksRes = await axios.get(`${API_URL}/tasks`);
    const tasks = tasksRes.data;
    console.log(`\n✅ Tâches: ${tasks.length} total`);
    console.log(`   - Assignées: ${tasks.filter(t => t.assignedToId).length}`);
    console.log(`   - Non assignées: ${tasks.filter(t => !t.assignedToId).length}`);
    
    // Vérifier les transitions
    const transitionsRes = await axios.get(`${API_URL}/transitions`);
    const transitions = transitionsRes.data;
    console.log(`\n✅ Transitions: ${transitions.length} total`);
    
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

verifyData();
