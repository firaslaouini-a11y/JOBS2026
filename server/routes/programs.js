const express = require('express');
const router = express.Router();
const db = require('../models');

// Get all programs
router.get('/', async (req, res) => {
  try {
    const programs = await db.Program.findAll({
      include: [
        { model: db.Location, as: 'location' }
      ],
      order: [['date', 'ASC'], ['startTime', 'ASC'], ['order', 'ASC']]
    });
    res.json(programs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get program by ID
router.get('/:id', async (req, res) => {
  try {
    const program = await db.Program.findByPk(req.params.id, {
      include: [
        { model: db.Location, as: 'location' },
        { 
          model: db.Task, 
          as: 'tasks',
          include: [
            { model: db.User, as: 'assignedTo' },
            { model: db.Location, as: 'location' }
          ]
        }
      ]
    });
    if (!program) {
      return res.status(404).json({ error: 'Program not found' });
    }
    res.json(program);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create program
router.post('/', async (req, res) => {
  try {
    const { title, date, startTime, endTime, locationId } = req.body;
    if (!title || !date || !startTime || !endTime || !locationId) {
      return res.status(400).json({ 
        success: false,
        message: 'Tous les champs obligatoires doivent être remplis' 
      });
    }

    const program = await db.Program.create(req.body);
    const programWithDetails = await db.Program.findByPk(program.id, {
      include: [{ model: db.Location, as: 'location' }]
    });
    res.status(201).json(programWithDetails);
  } catch (error) {
    res.status(400).json({ 
      success: false,
      message: error.message 
    });
  }
});

// Update program
router.put('/:id', async (req, res) => {
  try {
    const program = await db.Program.findByPk(req.params.id);
    if (!program) {
      return res.status(404).json({ error: 'Program not found' });
    }
    await program.update(req.body);
    const updatedProgram = await db.Program.findByPk(program.id, {
      include: [{ model: db.Location, as: 'location' }]
    });
    res.json(updatedProgram);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete program
router.delete('/:id', async (req, res) => {
  try {
    const program = await db.Program.findByPk(req.params.id);
    if (!program) {
      return res.status(404).json({ error: 'Program not found' });
    }
    await program.destroy();
    res.json({ message: 'Program deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
