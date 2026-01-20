const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

// Attendre que le serveur soit prêt
async function waitForServer(maxAttempts = 10) {
  console.log('🔍 Vérification de la disponibilité du serveur...');
  for (let i = 0; i < maxAttempts; i++) {
    try {
      await axios.get(`${API_URL}/locations`);
      console.log('✅ Serveur accessible!\n');
      return true;
    } catch (error) {
      console.log(`   Tentative ${i + 1}/${maxAttempts}...`);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  console.log('❌ Impossible de se connecter au serveur\n');
  return false;
}

// Emplacements
const locations = [
  { name: 'Entrée centre XPo', description: 'Point d\'entrée principal', capacity: 200 },
  { name: 'Centre Hannibal', description: 'Salle principale pour événements', capacity: 500 },
  { name: 'Hall Hannibal', description: 'Hall d\'accueil', capacity: 300 },
  { name: 'César 1', description: 'Salle César 1', capacity: 100 },
  { name: 'Olivier', description: 'Salle Olivier', capacity: 100 },
  { name: 'César 5 & César 6', description: 'Salles César 5 et 6', capacity: 150 },
  { name: 'Amphi César', description: 'Amphithéâtre César', capacity: 200 },
  { name: 'Restaurant les Jasmins', description: 'Restaurant principal', capacity: 400 },
  { name: 'César 5 à 6 & 7', description: 'Salles César 5, 6 et 7', capacity: 200 }
];

// Bureau Exécutif (9 personnes)
const bureauExecutif = [
  { email: 'firas.laouini@jetunisie.com', name: 'Firas Laouini', position: 'Responsable événementiel', role: 'Bureau exécutif' },
  { email: 'adem.jaouadi@jetunisie.com', name: 'Adem Jaouadi', position: 'Responsable SI', role: 'Bureau exécutif' },
  { email: 'mohamed.lahiani@jetunisie.com', name: 'Mohamed Lahiani', position: 'Responsable audit', role: 'Bureau exécutif' },
  { email: 'rayen.tarhouni@jetunisie.com', name: 'Rayen Tarhouni', position: 'Responsable Conseil', role: 'Bureau exécutif' },
  { email: 'emna.ezzaouia@jetunisie.com', name: 'Emna Ezzaouia', position: 'Responsable expansion et intégration', role: 'Bureau exécutif' },
  { email: 'ayoub.tabani@jetunisie.com', name: 'Ayoub Tabani', position: 'Président', role: 'Bureau exécutif' },
  { email: 'oumayma.koutini@jetunisie.com', name: 'Oumayma Koutini', position: 'Secrétaire Générale', role: 'Bureau exécutif' },
  { email: 'houssem.hkiri@jetunisie.com', name: 'Houssem Hkiri', position: 'Trésorier', role: 'Bureau exécutif' },
  { email: 'ghofrane.saadallah@jetunisie.com', name: 'Ghofrane Saadallah', position: 'Responsable Affaires étrangères', role: 'Bureau exécutif' }
];

// CDMs (échantillon - ajoutez tous si nécessaire)
const cdms = [
  'Mariem.maaref@jetunisie.com',
  'Koussay.ayari@jetunisie.com',
  'Islem.nasri@jetunisie.com',
  'Sara.ferchichi@jetunisie.com',
  'Bayrem.bejaoui@jetunisie.com',
  'Ameni.bouabdallah@jetunisie.com',
  'Adam.sahli@jetunisie.com',
  'Yassine.belgacem@jetunisie.com',
  'Maha.lassoued@jetunisie.com',
  'Adem.sayedi@jetunisie.com',
  'Bechir.marweni@jetunisie.com',
  'Yesmine.added@jetunisie.com',
  'Zeineb.baccouche@jetunisie.com',
  'Ines.aloui@jetunisie.com',
  'Rayen.fdhouli@jetunisie.com',
  'Rachid.zghal@jetunisie.com',
  'Amine.manai@jetunisie.com',
  'Rania.benzid@jetunisie.com',
  'Dhia.khlif@jetunisie.com',
  'Amenallah.sassi@jetunisie.com',
  'Sarra.benmaaouiaa@jetunisie.com',
  'Maryem.chihaoui@jetunisie.com',
  'Ilef.kefi@jetunisie.com',
  'Nour.charfi@jetunisie.com',
  'Ines.ghorbel@jetunisie.com',
  'Isra.lassoued@jetunisie.com',
  'Zeineb.naoui@jetunisie.com',
  'Hanine.najar@jetunisie.com',
  'Yomen.souissi@jetunisie.com',
  'Iman.larbi@jetunisie.com',
  'Houssem.mseddi@jetunisie.com',
  'Mariem.massoued@jetunisie.com',
  'Yassine.bellar@jetunisie.com',
  'Khalil.bentej@jetunisie.com',
  'Molka.abdmouleh@jetunisie.com',
  'Maryem.askri@jetunisie.com',
  'Sahar.khmiri@jetunisie.com',
  'Tayma.bensaid@jetunisie.com',
  'adem.sayadi@jetunisie.com',
  'mahalassoued235@gmail.com'
];

// OCs (échantillon - ajoutez tous si nécessaire)
const ocs = [
  'mecherguianaghim@gmail.com',
  'chakhariamira490@gmail.com',
  'mohammedaziz.cheikh@gmail.com',
  'youssef.bekir@sesame.com.tn',
  'chakhariameni55@gmail.com',
  'stounsi016@gmail.com',
  'gallaliw15@gmail.com',
  'kenzakhnisssi14@gmail.com',
  'tayebmayssen1@gmail.com',
  'dorrahbaieb000@gmail.com',
  'anistabbabi2@gmail.com',
  'le2kkoudri@gmail.com',
  'zaabinournour@gmail.com',
  'ghofrane.amdouni02@gmail.com',
  'emnabenmansour86@gmail.com',
  'ellafarhat.90@gmail.com',
  'ranimbenmaatoug105@gmail.com',
  'Yasminefertani3@gmail.com',
  'Benahmedrined6@gmail.com',
  'khalilsedghiani0@gmail.com',
  'Jrahmedjarray@gmail.com',
  'syramejry@gmail.com',
  'weslatineda704@gmail.com',
  'yasmine.arfaoui@etudiant-enit.utm.tn',
  'lahmer.asma555@gmail.com',
  'talebmalek150@gmail.com',
  'Linaochi24@gmail.com',
  'omar.hammouda8b6@gmail.com',
  'islemamri061@gmail.com',
  'brahimboy803@gmail.com',
  'elhamdimariem6@gmail.com',
  'troudihani00@gmail.com',
  'mesbehiyamina@gmail.com',
  'kenza.jedidi@esprit.tn',
  'hazemsaaf9@gmail.com',
  'sirinelloumi03@gmail.com',
  'yassminet225@gmail.com',
  'mayssembk@gmail.com',
  'hamidaaskri389@gmail.com',
  'cyrinenassej28@gmail.com',
  'salma.souab@gmail.com',
  'Soltaniz548@gmail.com',
  'sandra.harrazi1814@gmail.com',
  'boubakerabderrahman2003@gmail.com',
  'tnouha960@gmail.com',
  'refkalaabidi310@gmail.com',
  'elkbirhiba6@gmail.com',
  'sahliimen753@gmail.com',
  'nourelhouda.benaba@sesame.com.tn'
];

function extractNameFromEmail(email) {
  const localPart = email.split('@')[0];
  const parts = localPart.split('.');
  return parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}

async function createLocations() {
  console.log('📍 CRÉATION DES EMPLACEMENTS');
  console.log('═══════════════════════════════════════\n');
  
  let created = 0;
  for (const location of locations) {
    try {
      await axios.post(`${API_URL}/locations`, location);
      console.log(`✅ ${location.name}`);
      created++;
    } catch (error) {
      if (error.response?.status === 409) {
        console.log(`⚠️  ${location.name} (existe déjà)`);
      } else {
        console.log(`❌ ${location.name}: ${error.message}`);
      }
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  console.log(`\n✨ ${created}/${locations.length} emplacements créés\n`);
}

async function createUsers() {
  console.log('👥 CRÉATION DES UTILISATEURS');
  console.log('═══════════════════════════════════════\n');
  
  let created = 0;
  
  // 1. Bureau Exécutif
  console.log('👑 Bureau Exécutif:');
  for (const user of bureauExecutif) {
    try {
      await axios.post(`${API_URL}/users`, user);
      console.log(`✅ ${user.name} - ${user.position}`);
      created++;
    } catch (error) {
      if (error.response?.status === 409) {
        console.log(`⚠️  ${user.name} (existe déjà)`);
      } else {
        console.log(`❌ ${user.name}: ${error.message}`);
      }
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // 2. CDMs
  console.log('\n🎯 CDMs:');
  const bureauEmails = bureauExecutif.map(u => u.email.toLowerCase());
  const cdmsFiltered = cdms.filter(email => !bureauEmails.includes(email.toLowerCase()));
  
  for (const email of cdmsFiltered) {
    try {
      const name = extractNameFromEmail(email);
      await axios.post(`${API_URL}/users`, { name, email, role: 'CDM' });
      console.log(`✅ ${name}`);
      created++;
    } catch (error) {
      if (error.response?.status === 409) {
        console.log(`⚠️  ${extractNameFromEmail(email)} (existe déjà)`);
      } else {
        console.log(`❌ ${extractNameFromEmail(email)}: ${error.message}`);
      }
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // 3. OCs
  console.log('\n🔧 OCs:');
  for (const email of ocs) {
    try {
      const name = extractNameFromEmail(email);
      await axios.post(`${API_URL}/users`, { name, email, role: 'OC' });
      console.log(`✅ ${name}`);
      created++;
    } catch (error) {
      if (error.response?.status === 409) {
        console.log(`⚠️  ${extractNameFromEmail(email)} (existe déjà)`);
      } else {
        console.log(`❌ ${extractNameFromEmail(email)}: ${error.message}`);
      }
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  const total = bureauExecutif.length + cdmsFiltered.length + ocs.length;
  console.log(`\n✨ ${created}/${total} utilisateurs créés\n`);
}

async function showSummary() {
  console.log('📊 RÉSUMÉ FINAL');
  console.log('═══════════════════════════════════════\n');
  
  try {
    const [usersRes, locationsRes] = await Promise.all([
      axios.get(`${API_URL}/users`),
      axios.get(`${API_URL}/locations`)
    ]);
    
    const users = usersRes.data;
    const locations = locationsRes.data;
    
    console.log(`📍 Emplacements: ${locations.length}`);
    console.log(`👥 Utilisateurs: ${users.length}`);
    console.log(`   ├─ 👑 Bureau exécutif: ${users.filter(u => u.role === 'Bureau exécutif').length}`);
    console.log(`   ├─ 🎯 CDMs: ${users.filter(u => u.role === 'CDM').length}`);
    console.log(`   └─ 🔧 OCs: ${users.filter(u => u.role === 'OC').length}`);
    console.log('');
    console.log('✅ IMPORTATION TERMINÉE AVEC SUCCÈS!');
  } catch (error) {
    console.log('⚠️  Impossible de récupérer le résumé');
  }
}

async function main() {
  console.log('\n');
  console.log('╔═══════════════════════════════════════════════════╗');
  console.log('║   🚀 RÉIMPORTATION COMPLÈTE DES DONNÉES JOBS    ║');
  console.log('╚═══════════════════════════════════════════════════╝');
  console.log('');
  
  // Vérifier le serveur
  const serverReady = await waitForServer();
  if (!serverReady) {
    console.log('❌ Veuillez démarrer le serveur backend avec: node server/index.js');
    process.exit(1);
  }
  
  // Importer les données
  await createLocations();
  await createUsers();
  await showSummary();
  
  console.log('');
  console.log('🎉 Vous pouvez maintenant accéder à l\'application sur http://localhost:3000');
  console.log('');
}

main().catch(error => {
  console.error('❌ Erreur fatale:', error.message);
  process.exit(1);
});
