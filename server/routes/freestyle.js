const express = require('express');
const router = express.Router();
const openaiService = require('../services/openaiService');

// POST /api/freestyle/generate - Generate custom meal suggestions
router.post('/generate', async (req, res) => {
  try {
    const { protein, occasion, timeConstraint, ingredients, preferences, count = 5 } = req.body;
    
    const criteria = {
      protein,
      occasion,
      timeConstraint,
      ingredients,
      preferences,
      count
    };
    
    const result = await openaiService.generateFreestyleSuggestions(criteria);
    
    if (!result.success) {
      return res.status(503).json({
        error: 'Failed to generate suggestions',
        message: result.error
      });
    }
    
    res.json({
      success: true,
      criteria: criteria,
      suggestions: result.suggestions
    });
  } catch (error) {
    console.error('Error generating freestyle suggestions:', error);
    res.status(500).json({
      error: 'Failed to generate suggestions',
      message: error.message
    });
  }
});

// POST /api/freestyle/research - Generate cooking research for a meal idea
router.post('/research', async (req, res) => {
  try {
    const { name, protein, cuisine } = req.body || {};
    if (!name) {
      return res.status(400).json({ error: 'Meal name is required' });
    }

    const result = await openaiService.generateMealResearch({ name, protein, cuisine });
    if (!result.success) {
      return res.status(503).json({
        error: 'Failed to generate research',
        message: result.error
      });
    }

    res.json({
      meal: { name, protein, cuisine },
      research: result.research
    });
  } catch (error) {
    console.error('Error generating meal research:', error);
    res.status(500).json({
      error: 'Failed to generate research',
      message: error.message
    });
  }
});

module.exports = router;
