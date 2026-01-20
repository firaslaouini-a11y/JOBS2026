const axios = require('axios');

const API_URL = 'http://localhost:5000/api/users';

// Liste des OCs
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

// Liste des Chargés de missions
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
  'houssem.mseddi@etudiant-enit.utm.tn',
  'adem.sayadi@jetunisie.com',
  'ayoub.tabani@jetunisie.com',
  'oumayma.koutini@jetunisie.com',
  'houssem.hkiri@jetunisie.com',
  'firas.laouini@jetunisie.com',
  'ghofrane.saadallah@jetunisie.com',
  'adem.jaouadi@jetunisie.com',
  'mohamed.lahiani@jetunisie.com',
  'rayen.tarhouni@jetunisie.com',
  'emna.ezzaouia@jetunisie.com',
  'mahalassoued235@gmail.com'
];

// Fonction pour extraire le nom de l'email
function getNameFromEmail(email) {
  const localPart = email.split('@')[0];
  // Remplacer les points et underscores par des espaces
  const name = localPart.replace(/[._]/g, ' ');
  // Capitaliser chaque mot
  return name.split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

// Fonction pour créer un utilisateur
async function createUser(email, role) {
  try {
    const name = getNameFromEmail(email);
    const response = await axios.post(API_URL, {
      name,
      email,
      role
    });
    console.log(`✅ ${role} créé: ${name} (${email})`);
    return response.data;
  } catch (error) {
    if (error.response?.status === 409) {
      console.log(`⚠️  ${role} existe déjà: ${email}`);
    } else {
      console.error(`❌ Erreur pour ${email}:`);
      console.error('Status:', error.response?.status);
      console.error('Data:', error.response?.data);
      console.error('Message:', error.message);
      if (error.code) console.error('Code:', error.code);
    }
    return null;
  }
}

// Fonction principale
async function importUsers() {
  console.log('🚀 Début de l\'importation des utilisateurs...\n');
  
  console.log('📋 Création des OCs...');
  let ocCount = 0;
  for (const email of ocs) {
    const result = await createUser(email, 'OC');
    if (result) ocCount++;
    // Petite pause pour éviter de surcharger le serveur
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  console.log(`\n✅ ${ocCount}/${ocs.length} OCs créés\n`);
  
  console.log('📋 Création des Chargés de missions...');
  let cdmCount = 0;
  for (const email of cdms) {
    const result = await createUser(email, 'CDM');
    if (result) cdmCount++;
    // Petite pause pour éviter de surcharger le serveur
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  console.log(`\n✅ ${cdmCount}/${cdms.length} CDMs créés\n`);
  
  console.log('🎉 Importation terminée !');
  console.log(`📊 Total: ${ocCount + cdmCount} utilisateurs créés sur ${ocs.length + cdms.length}`);
}

// Lancer l'importation
importUsers().catch(console.error);
