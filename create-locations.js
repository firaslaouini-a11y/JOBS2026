const axios = require('axios');

const API_URL = 'http://localhost:5000/api/locations';

// Liste des locations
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

async function createLocations() {
  console.log('🚀 Création des locations...\n');

  let createCount = 0;

  for (const location of locations) {
    try {
      const response = await axios.post(API_URL, location);
      console.log(`✅ Location créée: ${location.name}`);
      createCount++;
    } catch (error) {
      if (error.response?.status === 409) {
        console.log(`⚠️  Location existe déjà: ${location.name}`);
      } else {
        console.error(`❌ Erreur pour ${location.name}:`, error.response?.data?.message || error.message);
      }
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log(`\n🎉 Création terminée : ${createCount}/${locations.length} locations créées`);
}

createLocations().catch(console.error);
