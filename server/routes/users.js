const express = require('express');
const router = express.Router();
const db = require('../models');

// Get all users
router.get('/', async (req, res) => {
  try {
    const users = await db.User.findAll({
      include: [{ model: db.Task, as: 'tasks' }]
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await db.User.findByPk(req.params.id, {
      include: [{ 
        model: db.Task, 
        as: 'tasks',
        include: [{ model: db.Location, as: 'location' }],
        order: [['date', 'ASC'], ['time', 'ASC']]
      }]
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create user
router.post('/', async (req, res) => {
  try {
    // Vérifier que les champs obligatoires sont présents
    const { name, email, role } = req.body;
    if (!name || !email || !role) {
      return res.status(400).json({ 
        success: false,
        message: 'Les champs nom, email et rôle sont obligatoires' 
      });
    }

    // Vérifier que le rôle est valide
    if (role !== 'OC' && role !== 'CDM') {
      return res.status(400).json({ 
        success: false,
        message: 'Le rôle doit être OC ou CDM' 
      });
    }

    const user = await db.User.create(req.body);
    res.status(201).json(user);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      res.status(400).json({ 
        success: false,
        message: 'Cet email est déjà utilisé' 
      });
    } else {
      res.status(400).json({ 
        success: false,
        message: error.message 
      });
    }
  }
});

// Update user
router.put('/:id', async (req, res) => {
  try {
    const user = await db.User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    await user.update(req.body);
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete user
router.delete('/:id', async (req, res) => {
  try {
    const user = await db.User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'Utilisateur introuvable' 
      });
    }

    // Supprimer d'abord toutes les tâches associées
    await db.Task.destroy({ where: { assignedToId: req.params.id } });

    // Puis supprimer l'utilisateur
    await user.destroy();
    res.json({ 
      success: true,
      message: 'Utilisateur et ses tâches supprimés avec succès' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

module.exports = router;
