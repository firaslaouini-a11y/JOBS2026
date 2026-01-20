const axios = require('axios');

const API_URL = 'http://localhost:5000/api/users';

// CDMs (42 personnes)
const cdmsEmails = [
  'adem.jaouadi@jetunisie.com',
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
  'houssem.mseddi@etudiant-enit.utm.tn',
  'adem.sayadi@jetunisie.com',
  'mahalassoued235@gmail.com'
];

// Bureau Exécutif JET (9 personnes - OCs avec positions)
const bureauExecutif = [
  { email: 'ayoub.tabani@jetunisie.com', position: 'Président' },
  { email: 'oumayma.koutini@jetunisie.com', position: 'Vice-Présidente' },
  { email: 'houssem.hkiri@jetunisie.com', position: 'Secrétaire Général' },
  { email: 'firas.laouini@jetunisie.com', position: 'Trésorier' },
  { email: 'ghofrane.saadallah@jetunisie.com', position: 'VP Qualité' },
  { email: 'adem.jaouadi@jetunisie.com', position: 'VP Communication' },
  { email: 'mohamed.lahiani@jetunisie.com', position: 'VP Relations Internationales' },
  { email: 'rayen.tarhouni@jetunisie.com', position: 'VP Développement' },
  { email: 'emna.ezzaouia@jetunisie.com', position: 'VP Événements' }
];

// OCs JET (49 personnes)
const ocsEmails = [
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

async function reimportAllUsers() {
  console.log('🚀 Réimportation complète des utilisateurs...\n');

  try {
    // 1. Récupérer tous les utilisateurs existants
    console.log('📊 Récupération des utilisateurs existants...');
    const response = await axios.get(API_URL);
    const existingUsers = response.data;
    console.log(`✅ ${existingUsers.length} utilisateurs trouvés\n`);

    // 2. Supprimer tous les utilisateurs existants
    console.log('🗑️  Suppression des utilisateurs existants...');
    for (const user of existingUsers) {
      try {
        await axios.delete(`${API_URL}/${user.id}`);
        console.log(`   ✓ ${user.name} supprimé`);
      } catch (error) {
        console.log(`   ✗ Erreur pour ${user.name}`);
      }
    }
    console.log('');

    let created = 0;

    // 3. Créer les CDMs (mais exclure ceux qui sont dans le bureau)
    console.log('👥 Création des CDMs...');
    const bureauEmails = bureauExecutif.map(b => b.email.toLowerCase());
    const cdmsToCreate = cdmsEmails.filter(email => !bureauEmails.includes(email.toLowerCase()));
    
    for (const email of cdmsToCreate) {
      try {
        const name = extractNameFromEmail(email);
        await axios.post(API_URL, {
          name,
          email,
          role: 'CDM'
        });
        console.log(`   ✓ ${name} (CDM)`);
        created++;
      } catch (error) {
        console.log(`   ✗ Erreur pour ${email}`);
      }
    }
    console.log('');

    // 4. Créer le Bureau Exécutif (OCs avec positions)
    console.log('🏛️  Création du Bureau Exécutif...');
    for (const member of bureauExecutif) {
      try {
        const name = extractNameFromEmail(member.email);
        await axios.post(API_URL, {
          name,
          email: member.email,
          role: 'OC',
          position: member.position
        });
        console.log(`   ✓ ${name} - ${member.position}`);
        created++;
      } catch (error) {
        console.log(`   ✗ Erreur pour ${member.email}`);
      }
    }
    console.log('');

    // 5. Créer les OCs (mais exclure ceux qui sont dans le bureau)
    console.log('👨‍💼 Création des OCs...');
    const ocsToCreate = ocsEmails.filter(email => !bureauEmails.includes(email.toLowerCase()));
    
    for (const email of ocsToCreate) {
      try {
        const name = extractNameFromEmail(email);
        await axios.post(API_URL, {
          name,
          email,
          role: 'OC'
        });
        console.log(`   ✓ ${name} (OC)`);
        created++;
      } catch (error) {
        console.log(`   ✗ Erreur pour ${email}`);
      }
    }
    console.log('');

    console.log('✅ RÉIMPORTATION TERMINÉE !');
    console.log(`📊 ${created} utilisateurs créés`);
    console.log(`   - CDMs: ${cdmsToCreate.length}`);
    console.log(`   - Bureau Exécutif: ${bureauExecutif.length}`);
    console.log(`   - OCs: ${ocsToCreate.length}`);
    console.log(`   - TOTAL: ${cdmsToCreate.length + bureauExecutif.length + ocsToCreate.length}`);

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('\n⚠️  Le serveur n\'est pas démarré. Lancez d\'abord: cd server && node index.js');
    }
  }
}

reimportAllUsers().catch(console.error);
