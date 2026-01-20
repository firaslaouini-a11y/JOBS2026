const express = require('express');
const router = express.Router();
const db = require('../models');
const fs = require('fs');
const path = require('path');

// Créer une sauvegarde de la base de données
router.post('/backup', async (req, res) => {
  try {
    const backupDir = path.join(__dirname, '../backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = path.join(backupDir, `jobs2026_backup_${timestamp}.db`);
    const dbPath = path.join(__dirname, '../database.sqlite');

    if (fs.existsSync(dbPath)) {
      fs.copyFileSync(dbPath, backupPath);
      res.json({ 
        success: true, 
        message: `💾 Sauvegarde créée: jobs2026_backup_${timestamp}.db`,
        filename: `jobs2026_backup_${timestamp}.db`
      });
    } else {
      res.status(404).json({ 
        success: false, 
        message: 'Base de données introuvable' 
      });
    }
  } catch (error) {
    console.error('Erreur backup:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur lors de la sauvegarde: ' + error.message 
    });
  }
});

// Exporter toutes les données en JSON
router.get('/export/json', async (req, res) => {
  try {
    const tasks = await db.Task.findAll({
      include: [
        { model: db.User, as: 'assignedTo' },
        { model: db.Location, as: 'location' }
      ]
    });
    const users = await db.User.findAll();
    const locations = await db.Location.findAll();

    const exportData = {
      exportDate: new Date().toISOString(),
      statistics: {
        totalTasks: tasks.length,
        totalUsers: users.length,
        totalLocations: locations.length
      },
      tasks: tasks,
      users: users,
      locations: locations
    };

    res.json(exportData);
  } catch (error) {
    console.error('Erreur export JSON:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur lors de l\'export JSON: ' + error.message 
    });
  }
});

// Exporter toutes les données en CSV
router.get('/export/csv', async (req, res) => {
  try {
    const tasks = await db.Task.findAll({
      include: [
        { model: db.User, as: 'assignedTo' },
        { model: db.Location, as: 'location' }
      ]
    });

    // En-tête CSV
    let csv = 'ID,Titre,Description,Date,Heure,Statut,Titulaire,Email Titulaire,Rôle,Emplacement,Adresse Emplacement\n';

    // Lignes de données
    tasks.forEach(task => {
      const row = [
        task.id,
        `"${task.title}"`,
        `"${task.description || ''}"`,
        task.date,
        task.time,
        task.status,
        `"${task.assignedTo?.name || ''}"`,
        `"${task.assignedTo?.email || ''}"`,
        task.assignedTo?.role || '',
        `"${task.location?.name || ''}"`,
        `"${task.location?.address || ''}"`
      ];
      csv += row.join(',') + '\n';
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="jobs2026_export_${new Date().toISOString().split('T')[0]}.csv"`);
    res.send('\uFEFF' + csv); // BOM UTF-8 pour Excel
  } catch (error) {
    console.error('Erreur export CSV:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur lors de l\'export CSV: ' + error.message 
    });
  }
});

// Réinitialiser toute la base de données
router.post('/reset', async (req, res) => {
  try {
    // Supprimer toutes les données dans l'ordre (foreign keys)
    await db.Task.destroy({ where: {}, truncate: true });
    await db.User.destroy({ where: {}, truncate: true });
    await db.Location.destroy({ where: {}, truncate: true });

    res.json({ 
      success: true, 
      message: '✅ Base de données réinitialisée avec succès' 
    });
  } catch (error) {
    console.error('Erreur reset:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur lors de la réinitialisation: ' + error.message 
    });
  }
});

// Obtenir les statistiques détaillées
router.get('/stats', async (req, res) => {
  try {
    const tasks = await db.Task.findAll();
    const users = await db.User.findAll();
    const locations = await db.Location.findAll();

    const stats = {
      tasks: {
        total: tasks.length,
        pending: tasks.filter(t => t.status === 'pending').length,
        in_progress: tasks.filter(t => t.status === 'in_progress').length,
        completed: tasks.filter(t => t.status === 'completed').length,
        cancelled: tasks.filter(t => t.status === 'cancelled').length
      },
      users: {
        total: users.length,
        ocs: users.filter(u => u.role === 'OC').length,
        cdms: users.filter(u => u.role === 'CDM').length
      },
      locations: {
        total: locations.length,
        withPhotos: locations.filter(l => l.photo).length
      }
    };

    res.json(stats);
  } catch (error) {
    console.error('Erreur stats:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur lors de la récupération des statistiques: ' + error.message 
    });
  }
});

module.exports = router;
