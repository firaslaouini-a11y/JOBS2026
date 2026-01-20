const express = require('express');
const router = express.Router();
const db = require('../models');

// GET toutes les transitions
router.get('/', async (req, res) => {
  try {
    const transitions = await db.Transition.findAll({
      include: [
        { model: db.User, as: 'assignedUser' },
        { model: db.Location, as: 'location' },
        { model: db.Task, as: 'relatedTask' }
      ],
      order: [['date', 'ASC'], ['time', 'ASC']]
    });
    res.json(transitions);
  } catch (error) {
    console.error('Erreur lors de la récupération des transitions:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET une transition par ID
router.get('/:id', async (req, res) => {
  try {
    const transition = await db.Transition.findByPk(req.params.id, {
      include: [
        { model: db.User, as: 'assignedUser' },
        { model: db.Location, as: 'location' },
        { model: db.Task, as: 'relatedTask' }
      ]
    });
    if (transition) {
      res.json(transition);
    } else {
      res.status(404).json({ error: 'Transition non trouvée' });
    }
  } catch (error) {
    console.error('Erreur lors de la récupération de la transition:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// POST créer une nouvelle transition
router.post('/', async (req, res) => {
  try {
    const transition = await db.Transition.create(req.body);
    const fullTransition = await db.Transition.findByPk(transition.id, {
      include: [
        { model: db.User, as: 'assignedUser' },
        { model: db.Location, as: 'location' },
        { model: db.Task, as: 'relatedTask' }
      ]
    });
    res.status(201).json(fullTransition);
  } catch (error) {
    console.error('Erreur lors de la création de la transition:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// PUT mettre à jour une transition
router.put('/:id', async (req, res) => {
  try {
    const transition = await db.Transition.findByPk(req.params.id);
    if (transition) {
      await transition.update(req.body);
      const updatedTransition = await db.Transition.findByPk(req.params.id, {
        include: [
          { model: db.User, as: 'assignedUser' },
          { model: db.Location, as: 'location' },
          { model: db.Task, as: 'relatedTask' }
        ]
      });
      res.json(updatedTransition);
    } else {
      res.status(404).json({ error: 'Transition non trouvée' });
    }
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la transition:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// DELETE supprimer une transition
router.delete('/:id', async (req, res) => {
  try {
    const transition = await db.Transition.findByPk(req.params.id);
    if (transition) {
      await transition.destroy();
      res.json({ message: 'Transition supprimée avec succès' });
    } else {
      res.status(404).json({ error: 'Transition non trouvée' });
    }
  } catch (error) {
    console.error('Erreur lors de la suppression de la transition:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
