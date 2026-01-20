const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const db = require('../models');

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 16 * 1024 * 1024 }, // 16MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images are allowed'));
  }
});

// Get all locations
router.get('/', async (req, res) => {
  try {
    const locations = await db.Location.findAll({
      include: [{ model: db.Task, as: 'tasks' }]
    });
    res.json(locations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get location by ID
router.get('/:id', async (req, res) => {
  try {
    const location = await db.Location.findByPk(req.params.id, {
      include: [{ model: db.Task, as: 'tasks' }]
    });
    if (!location) {
      return res.status(404).json({ error: 'Location not found' });
    }
    res.json(location);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create location with photo
router.post('/', upload.single('photo'), async (req, res) => {
  try {
    // Vérifier que le nom est présent
    if (!req.body.name) {
      return res.status(400).json({ 
        success: false,
        message: 'Le nom de l\'emplacement est obligatoire' 
      });
    }

    const locationData = {
      ...req.body,
      photo: req.file ? req.file.filename : null
    };
    const location = await db.Location.create(locationData);
    res.status(201).json(location);
  } catch (error) {
    res.status(400).json({ 
      success: false,
      message: error.message 
    });
  }
});

// Update location
router.put('/:id', upload.single('photo'), async (req, res) => {
  try {
    const location = await db.Location.findByPk(req.params.id);
    if (!location) {
      return res.status(404).json({ error: 'Location not found' });
    }
    const locationData = {
      ...req.body,
      photo: req.file ? req.file.filename : location.photo
    };
    await location.update(locationData);
    res.json(location);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete location
router.delete('/:id', async (req, res) => {
  try {
    const location = await db.Location.findByPk(req.params.id);
    if (!location) {
      return res.status(404).json({ 
        success: false,
        message: 'Emplacement introuvable' 
      });
    }

    // Supprimer d'abord toutes les tâches associées
    await db.Task.destroy({ where: { locationId: req.params.id } });

    // Puis supprimer l'emplacement
    await location.destroy();
    res.json({ 
      success: true,
      message: 'Emplacement et ses tâches supprimés avec succès' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
});

module.exports = router;
