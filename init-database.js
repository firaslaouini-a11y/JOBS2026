const db = require('./server/models');

console.log('\n╔═══════════════════════════════════════════════════════════╗');
console.log('║   🗄️  INITIALISATION DE LA BASE DE DONNÉES JOBS 2026   ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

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

// Bureau Exécutif
const bureauExecutif = [
  { name: 'Firas Laouini', email: 'firas.laouini@jetunisie.com', position: 'Responsable événementiel', role: 'Bureau exécutif' },
  { name: 'Adem Jaouadi', email: 'adem.jaouadi@jetunisie.com', position: 'Responsable SI', role: 'Bureau exécutif' },
  { name: 'Mohamed Lahiani', email: 'mohamed.lahiani@jetunisie.com', position: 'Responsable audit', role: 'Bureau exécutif' },
  { name: 'Rayen Tarhouni', email: 'rayen.tarhouni@jetunisie.com', position: 'Responsable Conseil', role: 'Bureau exécutif' },
  { name: 'Emna Ezzaouia', email: 'emna.ezzaouia@jetunisie.com', position: 'Responsable expansion et intégration', role: 'Bureau exécutif' },
  { name: 'Ayoub Tabani', email: 'ayoub.tabani@jetunisie.com', position: 'Président', role: 'Bureau exécutif' },
  { name: 'Oumayma Koutini', email: 'oumayma.koutini@jetunisie.com', position: 'Secrétaire Générale', role: 'Bureau exécutif' },
  { name: 'Houssem Hkiri', email: 'houssem.hkiri@jetunisie.com', position: 'Trésorier', role: 'Bureau exécutif' },
  { name: 'Ghofrane Saadallah', email: 'ghofrane.saadallah@jetunisie.com', position: 'Responsable Affaires étrangères', role: 'Bureau exécutif' }
];

// CDMs
const cdmsEmails = [
  'Mariem.maaref@jetunisie.com', 'Koussay.ayari@jetunisie.com', 'Islem.nasri@jetunisie.com',
  'Sara.ferchichi@jetunisie.com', 'Bayrem.bejaoui@jetunisie.com', 'Ameni.bouabdallah@jetunisie.com',
  'Adam.sahli@jetunisie.com', 'Yassine.belgacem@jetunisie.com', 'Maha.lassoued@jetunisie.com',
  'Adem.sayedi@jetunisie.com', 'Bechir.marweni@jetunisie.com', 'Yesmine.added@jetunisie.com',
  'Zeineb.baccouche@jetunisie.com', 'Ines.aloui@jetunisie.com', 'Rayen.fdhouli@jetunisie.com',
  'Rachid.zghal@jetunisie.com', 'Amine.manai@jetunisie.com', 'Rania.benzid@jetunisie.com',
  'Dhia.khlif@jetunisie.com', 'Amenallah.sassi@jetunisie.com', 'Sarra.benmaaouiaa@jetunisie.com',
  'Maryem.chihaoui@jetunisie.com', 'Ilef.kefi@jetunisie.com', 'Nour.charfi@jetunisie.com',
  'Ines.ghorbel@jetunisie.com', 'Isra.lassoued@jetunisie.com', 'Zeineb.naoui@jetunisie.com',
  'Hanine.najar@jetunisie.com', 'Yomen.souissi@jetunisie.com', 'Iman.larbi@jetunisie.com',
  'Houssem.mseddi@jetunisie.com', 'Mariem.massoued@jetunisie.com', 'Yassine.bellar@jetunisie.com',
  'Khalil.bentej@jetunisie.com', 'Molka.abdmouleh@jetunisie.com', 'Maryem.askri@jetunisie.com',
  'Sahar.khmiri@jetunisie.com', 'Tayma.bensaid@jetunisie.com', 'adem.sayadi@jetunisie.com',
  'mahalassoued235@gmail.com'
];

// OCs
const ocsEmails = [
  'mecherguianaghim@gmail.com', 'chakhariamira490@gmail.com', 'mohammedaziz.cheikh@gmail.com',
  'youssef.bekir@sesame.com.tn', 'chakhariameni55@gmail.com', 'stounsi016@gmail.com',
  'gallaliw15@gmail.com', 'kenzakhnisssi14@gmail.com', 'tayebmayssen1@gmail.com',
  'dorrahbaieb000@gmail.com', 'anistabbabi2@gmail.com', 'le2kkoudri@gmail.com',
  'zaabinournour@gmail.com', 'ghofrane.amdouni02@gmail.com', 'emnabenmansour86@gmail.com',
  'ellafarhat.90@gmail.com', 'ranimbenmaatoug105@gmail.com', 'Yasminefertani3@gmail.com',
  'Benahmedrined6@gmail.com', 'khalilsedghiani0@gmail.com', 'Jrahmedjarray@gmail.com',
  'syramejry@gmail.com', 'weslatineda704@gmail.com', 'yasmine.arfaoui@etudiant-enit.utm.tn',
  'lahmer.asma555@gmail.com', 'talebmalek150@gmail.com', 'Linaochi24@gmail.com',
  'omar.hammouda8b6@gmail.com', 'islemamri061@gmail.com', 'brahimboy803@gmail.com',
  'elhamdimariem6@gmail.com', 'troudihani00@gmail.com', 'mesbehiyamina@gmail.com',
  'kenza.jedidi@esprit.tn', 'hazemsaaf9@gmail.com', 'sirinelloumi03@gmail.com',
  'yassminet225@gmail.com', 'mayssembk@gmail.com', 'hamidaaskri389@gmail.com',
  'cyrinenassej28@gmail.com', 'salma.souab@gmail.com', 'Soltaniz548@gmail.com',
  'sandra.harrazi1814@gmail.com', 'boubakerabderrahman2003@gmail.com', 'tnouha960@gmail.com',
  'refkalaabidi310@gmail.com', 'elkbirhiba6@gmail.com', 'sahliimen753@gmail.com',
  'nourelhouda.benaba@sesame.com.tn'
];

function extractNameFromEmail(email) {
  const localPart = email.split('@')[0];
  const parts = localPart.split('.');
  return parts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}

async function initDatabase() {
  try {
    console.log('🔄 Synchronisation de la base de données...');
    await db.sequelize.sync({ force: true });
    console.log('✅ Base de données synchronisée\n');

    // 1. Créer les emplacements
    console.log('📍 CRÉATION DES EMPLACEMENTS');
    console.log('─────────────────────────────────────────');
    for (const location of locations) {
      await db.Location.create(location);
      console.log(`   ✅ ${location.name}`);
    }
    console.log(`\n   ✨ ${locations.length} emplacements créés\n`);

    // 2. Créer le Bureau Exécutif
    console.log('👑 CRÉATION DU BUREAU EXÉCUTIF');
    console.log('─────────────────────────────────────────');
    for (const user of bureauExecutif) {
      await db.User.create(user);
      console.log(`   ✅ ${user.name} - ${user.position}`);
    }
    console.log(`\n   ✨ ${bureauExecutif.length} membres du Bureau exécutif créés\n`);

    // 3. Créer les CDMs (exclure ceux du bureau)
    console.log('🎯 CRÉATION DES CDMs');
    console.log('─────────────────────────────────────────');
    const bureauEmails = bureauExecutif.map(u => u.email.toLowerCase());
    const cdmsFiltered = cdmsEmails.filter(email => !bureauEmails.includes(email.toLowerCase()));
    
    for (const email of cdmsFiltered) {
      const name = extractNameFromEmail(email);
      await db.User.create({ name, email, role: 'CDM' });
      console.log(`   ✅ ${name}`);
    }
    console.log(`\n   ✨ ${cdmsFiltered.length} CDMs créés\n`);

    // 4. Créer les OCs
    console.log('🔧 CRÉATION DES OCs');
    console.log('─────────────────────────────────────────');
    for (const email of ocsEmails) {
      const name = extractNameFromEmail(email);
      await db.User.create({ name, email, role: 'OC' });
      console.log(`   ✅ ${name}`);
    }
    console.log(`\n   ✨ ${ocsEmails.length} OCs créés\n`);

    // Résumé final
    const users = await db.User.findAll();
    const locs = await db.Location.findAll();
    
    console.log('╔═══════════════════════════════════════════════════════════╗');
    console.log('║                    📊 RÉSUMÉ FINAL                        ║');
    console.log('╚═══════════════════════════════════════════════════════════╝\n');
    console.log(`   📍 Emplacements:        ${locs.length}`);
    console.log(`   👥 Utilisateurs:        ${users.length}`);
    console.log(`      ├─ 👑 Bureau exécutif: ${users.filter(u => u.role === 'Bureau exécutif').length}`);
    console.log(`      ├─ 🎯 CDMs:            ${users.filter(u => u.role === 'CDM').length}`);
    console.log(`      └─ 🔧 OCs:             ${users.filter(u => u.role === 'OC').length}`);
    console.log('\n   ✅ BASE DE DONNÉES INITIALISÉE AVEC SUCCÈS!\n');

  } catch (error) {
    console.error('\n❌ ERREUR:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    await db.sequelize.close();
    process.exit(0);
  }
}

initDatabase();
