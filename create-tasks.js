const axios = require('axios');

const API_URL = 'http://localhost:5000/api/tasks';
const LOCATIONS_URL = 'http://localhost:5000/api/locations';

// Tâches de la journée 1 - 7 février 2026
const tasksDay1 = [
  {
    title: 'Check in',
    description: 'Accueil et enregistrement des participants. Début au plus tôt: 07:00, Début au plus tard: 07:05, Fin plus tôt: 11:00, Fin plus tard: 11:30',
    date: '2026-02-07',
    time: '07:00:00',
    location: 'Entrée centre XPo'
  },
  {
    title: 'Check in des juniors à la salle',
    description: 'Accueil des juniors dans la salle. Début: 11:30-12:15, Fin: 12:50-13:00',
    date: '2026-02-07',
    time: '11:30:00',
    location: 'Centre Hannibal'
  },
  {
    title: 'Cérémonie d\'ouverture',
    description: 'Cérémonie d\'ouverture officielle. Début: 13:00-13:30, Fin: 14:00-14:15',
    date: '2026-02-07',
    time: '13:00:00',
    location: 'Centre Hannibal'
  },
  {
    title: 'Key notes',
    description: 'Présentations principales. Début: 14:00-14:15, Fin: 15:00-15:10',
    date: '2026-02-07',
    time: '14:00:00',
    location: 'Centre Hannibal'
  },
  {
    title: 'Pause café',
    description: 'Pause café pour tous les participants. Début: 15:00-15:10, Fin: 15:45-16:00',
    date: '2026-02-07',
    time: '15:00:00',
    location: 'Hall Hannibal'
  },
  {
    title: 'Session 1: From miles to Millions',
    description: 'Session parallèle 1. Fin: 19:30',
    date: '2026-02-07',
    time: '17:00:00',
    location: 'Centre Hannibal'
  },
  {
    title: 'Session 2: From Local to International',
    description: 'Session parallèle 2. Fin: 19:00',
    date: '2026-02-07',
    time: '17:00:00',
    location: 'César 1'
  },
  {
    title: 'Session 3: The Market Lab',
    description: 'Session parallèle 3. Début: 17:00-17:10, Fin: 18:45-19:10',
    date: '2026-02-07',
    time: '17:00:00',
    location: 'Olivier'
  },
  {
    title: 'Session 4: From Map to Zenith',
    description: 'Session parallèle 4. Fin: 19:00',
    date: '2026-02-07',
    time: '17:00:00',
    location: 'César 5 & César 6'
  },
  {
    title: 'Session 5: Marketing by EXIST',
    description: 'Session parallèle 5. Fin: 19:20',
    date: '2026-02-07',
    time: '17:00:00',
    location: 'Amphi César'
  },
  {
    title: 'Dîner',
    description: 'Dîner pour tous les participants. Début: 19:00-19:15, Fin: 20:30-20:45',
    date: '2026-02-07',
    time: '19:00:00',
    location: 'Restaurant les Jasmins'
  },
  {
    title: 'Team building 1: JEOPARDY!',
    description: 'Activité team building JEOPARDY. Début: 20:30-20:45, Fin: 22:30-22:45',
    date: '2026-02-07',
    time: '20:30:00',
    location: 'César 5 à 6 & 7'
  },
  {
    title: 'Team building 2: JET Sports',
    description: 'Activité team building JET Sports',
    date: '2026-02-07',
    time: '20:30:00',
    location: 'Centre Hannibal'
  },
  {
    title: 'Team building 3: لعبة شريط',
    description: 'Activité team building لعبة شريط',
    date: '2026-02-07',
    time: '20:30:00',
    location: 'Amphi César'
  },
  {
    title: 'Team building 4: à faire',
    description: 'Activité team building à définir',
    date: '2026-02-07',
    time: '20:30:00',
    location: 'Hall Hannibal'
  },
  {
    title: 'Retour aux chambres',
    description: 'Retour des participants aux chambres. Début: 22:30-22:45, Fin: 23:00',
    date: '2026-02-07',
    time: '22:30:00',
    location: 'Centre Hannibal'
  },
  {
    title: 'Soirée',
    description: 'Soirée festive. Début: 23:00-23:30, Fin: 01:30-02:00',
    date: '2026-02-07',
    time: '23:00:00',
    location: 'Centre Hannibal'
  }
];

// Tâches de la journée 2 - 8 février 2026
const tasksDay2 = [
  {
    title: 'Petit déjeuner',
    description: 'Petit déjeuner pour tous les participants. Début: 06:30-07:00, Fin: 08:30-09:00',
    date: '2026-02-08',
    time: '06:30:00',
    location: 'Restaurant les Jasmins'
  },
  {
    title: 'Business Game',
    description: 'Jeu d\'entreprise. Début: 10:00-10:15, Fin: 13:30-14:00',
    date: '2026-02-08',
    time: '10:00:00',
    location: 'Centre Hannibal'
  },
  {
    title: 'Check out + Pause café',
    description: 'Départ et pause café. Début: 13:45-13:50, Fin: 14:20-14:30',
    date: '2026-02-08',
    time: '13:45:00',
    location: 'Entrée centre XPo'
  },
  {
    title: 'Clôture',
    description: 'Cérémonie de clôture. Début: 14:30-14:40, Fin: 16:30-16:45',
    date: '2026-02-08',
    time: '14:30:00',
    location: 'Centre Hannibal'
  }
];

async function createTasks() {
  console.log('🚀 Création des tâches pour les deux journées...\n');

  // Récupérer les locations
  const locationsResponse = await axios.get(LOCATIONS_URL);
  const locations = locationsResponse.data;

  const allTasks = [...tasksDay1, ...tasksDay2];
  let createCount = 0;

  for (const taskData of allTasks) {
    try {
      // Trouver la location
      const location = locations.find(l => l.name === taskData.location);
      
      if (!location) {
        console.error(`❌ Location non trouvée: ${taskData.location}`);
        continue;
      }

      // Créer la tâche sans assignation (pour le moment)
      // On utilisera assignedToId = 1 par défaut (le premier utilisateur)
      const taskToCreate = {
        title: taskData.title,
        description: taskData.description,
        date: taskData.date,
        time: taskData.time,
        locationId: location.id,
        assignedToId: 1,
        status: 'pending'
      };

      const response = await axios.post(API_URL, taskToCreate);
      console.log(`✅ Tâche créée: ${taskData.title} (${taskData.date})`);
      createCount++;
    } catch (error) {
      console.error(`❌ Erreur pour ${taskData.title}:`, error.response?.data?.message || error.message);
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log(`\n🎉 Création terminée : ${createCount}/${allTasks.length} tâches créées`);
  console.log(`\n📊 Répartition:`);
  console.log(`   - Journée 1 (7 février): ${tasksDay1.length} tâches`);
  console.log(`   - Journée 2 (8 février): ${tasksDay2.length} tâches`);
}

createTasks().catch(console.error);
