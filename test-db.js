const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function testDatabase() {
  try {
    console.log('\n🔍 VÉRIFICATION COMPLÈTE DE LA BASE DE DONNÉES\n');
    console.log('='.repeat(60));
    
    // 1. Vérifier les utilisateurs
    console.log('\n📊 UTILISATEURS:');
    const usersRes = await axios.get(`${API_URL}/users`);
    const users = usersRes.data;
    console.log(`   Total: ${users.length}`);
    console.log(`   - OCs: ${users.filter(u => u.role === 'OC').length}`);
    console.log(`   - CDMs: ${users.filter(u => u.role === 'CDM').length}`);
    console.log(`   - Avec email: ${users.filter(u => u.email).length}`);
    console.log(`   - Avec position: ${users.filter(u => u.position).length}`);
    
    // 2. Afficher les rôles disponibles
    console.log('\n🎭 RÔLES DISPONIBLES:');
    const roles = [...new Set(users.map(u => u.role))];
    roles.forEach(role => {
      const count = users.filter(u => u.role === role).length;
      console.log(`   - ${role}: ${count} utilisateurs`);
    });
    
    // 3. Afficher les positions de leadership
    console.log('\n👑 POSITIONS DE LEADERSHIP:');
    const positions = users.filter(u => u.position);
    if (positions.length > 0) {
      positions.forEach(u => {
        console.log(`   - ${u.name} (${u.position}): ${u.role} - ${u.email}`);
      });
    } else {
      console.log('   Aucune position définie');
    }
    
    // 4. Vérifier les emplacements
    console.log('\n📍 EMPLACEMENTS:');
    const locationsRes = await axios.get(`${API_URL}/locations`);
    const locations = locationsRes.data;
    console.log(`   Total: ${locations.length}`);
    if (locations.length > 0) {
      locations.forEach(loc => {
        console.log(`   - ${loc.name}${loc.address ? ' (' + loc.address + ')' : ''}`);
      });
    }
    
    // 5. Vérifier les tâches
    console.log('\n📋 TÂCHES:');
    const tasksRes = await axios.get(`${API_URL}/tasks`);
    const tasks = tasksRes.data;
    console.log(`   Total: ${tasks.length}`);
    console.log(`   - Assignées: ${tasks.filter(t => t.assignedToId).length}`);
    console.log(`   - Non assignées: ${tasks.filter(t => !t.assignedToId).length}`);
    
    const statuses = [...new Set(tasks.map(t => t.status))];
    console.log('   Par statut:');
    statuses.forEach(status => {
      const count = tasks.filter(t => t.status === status).length;
      console.log(`     - ${status}: ${count}`);
    });
    
    // 6. Vérifier les transitions
    console.log('\n🔄 TRANSITIONS:');
    const transitionsRes = await axios.get(`${API_URL}/transitions`);
    const transitions = transitionsRes.data;
    console.log(`   Total: ${transitions.length}`);
    
    // 7. Exemples d'utilisateurs
    console.log('\n📧 EXEMPLES D\'UTILISATEURS (10 premiers):');
    users.slice(0, 10).forEach(u => {
      console.log(`   ${u.name}`);
      console.log(`     - Email: ${u.email}`);
      console.log(`     - Rôle: ${u.role}`);
      if (u.position) console.log(`     - Position: ${u.position}`);
      if (u.phone) console.log(`     - Téléphone: ${u.phone}`);
      console.log('');
    });
    
    // 8. Résumé
    console.log('\n' + '='.repeat(60));
    console.log('✅ RÉSUMÉ:');
    console.log(`   - Base de données: SQLite (database.sqlite)`);
    console.log(`   - Tables: Users, Locations, Tasks, Transitions`);
    console.log(`   - Rôles configurés: ${roles.join(', ')}`);
    console.log(`   - Données présentes: ${users.length} users, ${locations.length} locations, ${tasks.length} tasks`);
    console.log('='.repeat(60) + '\n');
    
  } catch (error) {
    console.error('\n❌ ERREUR:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Données:', error.response.data);
    } else if (error.code === 'ECONNREFUSED') {
      console.error('   Le serveur n\'est pas démarré sur http://localhost:5000');
      console.error('   Démarrez le serveur avec: cd server && node index.js');
    }
  }
}

testDatabase();
