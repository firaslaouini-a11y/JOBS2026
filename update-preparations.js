const axios = require('axios');

const API_URL = 'http://localhost:5000/api/tasks';

// Préparations suggérées selon le type de tâche
const preparations = {
  'Check in': {
    time: 60,
    description: 'Préparer les badges, listes des participants, matériel d\'accueil, signalétique'
  },
  'Check in des juniors à la salle': {
    time: 30,
    description: 'Vérifier la salle, préparer les supports, tester le matériel audiovisuel'
  },
  'Cérémonie d\'ouverture': {
    time: 45,
    description: 'Installer le matériel son/lumière, tester les micros, préparer la scène'
  },
  'Key notes': {
    time: 30,
    description: 'Vérifier les présentations, tester les connexions, préparer l\'accueil des intervenants'
  },
  'Pause café': {
    time: 45,
    description: 'Coordonner avec le traiteur, installer les tables, vérifier les quantités'
  },
  'Session': {
    time: 30,
    description: 'Préparer la salle, installer le matériel, briefing avec l\'intervenant'
  },
  'Dîner': {
    time: 60,
    description: 'Vérifier l\'installation des tables, coordonner avec le restaurant, plan de placement'
  },
  'Team building': {
    time: 45,
    description: 'Installer le matériel nécessaire, préparer les équipes, briefing des animateurs'
  },
  'Retour aux chambres': {
    time: 15,
    description: 'Vérifier les moyens de transport, coordonner avec la sécurité'
  },
  'Soirée': {
    time: 60,
    description: 'Installation DJ/musique, lumières, décoration, coordination sécurité'
  },
  'Petit déjeuner': {
    time: 45,
    description: 'Coordonner avec le restaurant, vérifier les installations'
  },
  'Business Game': {
    time: 45,
    description: 'Préparer le matériel du jeu, briefing des équipes, installer les espaces'
  },
  'Check out': {
    time: 30,
    description: 'Préparer les documents de sortie, coordonner les départs'
  },
  'Clôture': {
    time: 45,
    description: 'Installer le matériel, préparer les certificats/récompenses, tester l\'audiovisuel'
  }
};

function getPreparation(taskTitle) {
  // Rechercher la clé qui correspond au titre de la tâche
  for (const [key, prep] of Object.entries(preparations)) {
    if (taskTitle.toLowerCase().includes(key.toLowerCase())) {
      return prep;
    }
  }
  // Par défaut
  return {
    time: 30,
    description: 'Arriver sur place, vérifier le matériel, coordonner avec l\'équipe'
  };
}

async function updateTasksPreparations() {
  console.log('🚀 Mise à jour des préparations pour toutes les tâches...\n');

  try {
    const response = await axios.get(API_URL);
    const tasks = response.data;

    console.log(`📋 ${tasks.length} tâches trouvées\n`);

    let updateCount = 0;

    for (const task of tasks) {
      const prep = getPreparation(task.title);
      
      try {
        await axios.put(`${API_URL}/${task.id}`, {
          ...task,
          preparationTime: prep.time,
          preparationDescription: prep.description
        });
        
        console.log(`✅ ${task.title} - Préparation: ${prep.time} min`);
        updateCount++;
      } catch (error) {
        console.error(`❌ Erreur pour ${task.title}:`, error.message);
      }
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log(`\n🎉 Mise à jour terminée : ${updateCount}/${tasks.length} tâches mises à jour`);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  }
}

updateTasksPreparations().catch(console.error);
