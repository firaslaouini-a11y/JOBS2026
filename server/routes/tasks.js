const express = require('express');
const router = express.Router();
const db = require('../models');

// Get all tasks
router.get('/', async (req, res) => {
  try {
    const tasks = await db.Task.findAll({
      include: [
        { model: db.User, as: 'assignedTo' },
        { model: db.Location, as: 'location' },
        {
          model: db.Transition,
          as: 'transition',
          include: [{ model: db.Location, as: 'location' }]
        }
      ],
      order: [['date', 'ASC'], ['time', 'ASC']]
    });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get task by ID
router.get('/:id', async (req, res) => {
  try {
    const task = await db.Task.findByPk(req.params.id, {
      include: [
        { model: db.User, as: 'assignedTo' },
        { model: db.Location, as: 'location' },
        {
          model: db.Transition,
          as: 'transition',
          include: [{ model: db.Location, as: 'location' }]
        }
      ]
    });
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create task
router.post('/', async (req, res) => {
  try {
    // Vérifier que les champs obligatoires sont présents
    const { title, date, time, assignedToId, locationId } = req.body;
    if (!title || !date || !time || !assignedToId || !locationId) {
      return res.status(400).json({ 
        success: false,
        message: 'Tous les champs obligatoires doivent être remplis (titre, date, heure, titulaire, emplacement)' 
      });
    }

    // Vérifier que l'utilisateur existe
    const user = await db.User.findByPk(assignedToId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: 'Le titulaire sélectionné n\'existe pas' 
      });
    }

    // Vérifier que l'emplacement existe
    const location = await db.Location.findByPk(locationId);
    if (!location) {
      return res.status(404).json({ 
        success: false,
        message: 'L\'emplacement sélectionné n\'existe pas' 
      });
    }

    const task = await db.Task.create(req.body);
    const taskWithDetails = await db.Task.findByPk(task.id, {
      include: [
        { model: db.User, as: 'assignedTo' },
        { model: db.Location, as: 'location' },
        {
          model: db.Transition,
          as: 'transition',
          include: [{ model: db.Location, as: 'location' }]
        }
      ]
    });
    res.status(201).json(taskWithDetails);
  } catch (error) {
    res.status(400).json({ 
      success: false,
      message: error.message 
    });
  }
});

// Update task
router.put('/:id', async (req, res) => {
  try {
    const task = await db.Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    await task.update(req.body);
    const taskWithDetails = await db.Task.findByPk(task.id, {
      include: [
        { model: db.User, as: 'assignedTo' },
        { model: db.Location, as: 'location' },
        {
          model: db.Transition,
          as: 'transition',
          include: [{ model: db.Location, as: 'location' }]
        }
      ]
    });
    res.json(taskWithDetails);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete task
router.delete('/:id', async (req, res) => {
  try {
    const task = await db.Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    await task.destroy();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
