const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const openaiService = require('../services/openaiService');

const router = express.Router();
const FAVORITES_FILE = path.join(__dirname, '../data/favorites.json');

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'meal';

async function getFavorites() {
  try {
    const data = await fs.readFile(FAVORITES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading favorites:', error);
    return [];
  }
}

// GET / - Read favorites.json and return all meals
router.get('/', async (req, res) => {
  try {
    const favorites = await getFavorites();
    const { protein, cuisine, difficulty, search } = req.query;

    let filtered = favorites;
    if (protein) {
      filtered = filtered.filter((m) => (m.protein || '').toLowerCase().includes(String(protein).toLowerCase()));
    }
    if (cuisine) {
      filtered = filtered.filter((m) => (m.cuisine || '').toLowerCase().includes(String(cuisine).toLowerCase()));
    }
    if (difficulty) {
      filtered = filtered.filter((m) => (m.difficulty || '').toLowerCase() === String(difficulty).toLowerCase());
    }
    if (search) {
      const q = String(search).toLowerCase();
      filtered = filtered.filter((m) =>
        (m.name || '').toLowerCase().includes(q) ||
        (m.cuisine || '').toLowerCase().includes(q) ||
        (m.tags || []).some((t) => String(t).toLowerCase().includes(q)),
      );
    }

    res.json(filtered);
  } catch (error) {
    console.error('Error fetching meals:', error);
    res.status(500).json({ 
      error: 'Failed to fetch meals',
      message: error.message 
    });
  }
});

// POST / - Add a new meal to favorites
router.post('/', async (req, res) => {
  try {
    const { name, protein, cuisine, difficulty, tags, sides, ingredients } = req.body || {};

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Meal name is required' });
    }

    const favorites = await getFavorites();
    const existing = favorites.find(
      (m) => String(m.name).toLowerCase() === String(name).toLowerCase(),
    );
    if (existing) {
      return res.status(409).json({ error: 'Meal already exists', meal: existing });
    }

    const baseId = slugify(name);
    let id = baseId;
    let counter = 1;
    while (favorites.some((m) => m.id === id)) {
      counter += 1;
      id = `${baseId}-${counter}`;
    }

    const newMeal = {
      id,
      name: String(name).trim(),
      protein: protein || 'Unknown',
      cuisine: cuisine || 'Various',
      difficulty: difficulty || 'Medium',
      tags: Array.isArray(tags) ? tags : [],
      sides: Array.isArray(sides) ? sides : [],
    };

    if (Array.isArray(ingredients) && ingredients.length > 0) {
      newMeal.ingredients = ingredients;
    }

    favorites.push(newMeal);
    await fs.writeFile(FAVORITES_FILE, JSON.stringify(favorites, null, 2));

    res.status(201).json(newMeal);
  } catch (error) {
    console.error('Error adding meal:', error);
    res.status(500).json({ error: 'Failed to add meal', message: error.message });
  }
});

// POST /:id/research - Generate cooking research for a meal
router.post('/:id/research', async (req, res) => {
  try {
    const { id } = req.params;
    const favorites = await getFavorites();
    const meal = favorites.find((m) => m.id === id);

    if (!meal) {
      return res.status(404).json({
        error: 'Meal not found',
        message: `No meal found with id: ${id}`
      });
    }

    const result = await openaiService.generateMealResearch(meal);
    if (!result.success) {
      return res.status(503).json({
        error: 'Failed to generate research',
        message: result.error
      });
    }

    res.json({
      meal,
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

// GET /:id - Find and return specific meal by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const favorites = await getFavorites();
    const meal = favorites.find(m => m.id === id);
    
    if (!meal) {
      return res.status(404).json({ 
        error: 'Meal not found',
        message: `No meal found with id: ${id}` 
      });
    }
    
    res.json(meal);
  } catch (error) {
    console.error('Error fetching meal:', error);
    res.status(500).json({ 
      error: 'Failed to fetch meal',
      message: error.message 
    });
  }
});

// POST /:id/variations - Generate variations using OpenAI
router.post('/:id/variations', async (req, res) => {
  try {
    const { id } = req.params;
    const favorites = await getFavorites();
    const meal = favorites.find(m => m.id === id);
    
    if (!meal) {
      return res.status(404).json({ 
        error: 'Meal not found',
        message: `No meal found with id: ${id}` 
      });
    }
    
    const result = await openaiService.generateVariations(meal);
    
    if (!result.success) {
      return res.status(503).json({ 
        error: 'Failed to generate variations',
        message: result.error 
      });
    }
    
    res.json({
      meal: meal,
      variations: result.variations
    });
  } catch (error) {
    console.error('Error generating variations:', error);
    res.status(500).json({ 
      error: 'Failed to generate variations',
      message: error.message 
    });
  }
});

module.exports = router;
