const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');

const FAVORITES_FILE = path.join(__dirname, '../data/favorites.json');

async function getFavorites() {
  try {
    const data = await fs.readFile(FAVORITES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading favorites:', error);
    return [];
  }
}

// GET /api/suggestions/weekly - Generate a balanced weekly meal plan
router.get('/weekly', async (req, res) => {
  try {
    const favorites = await getFavorites();
    
    // Group by difficulty
    const easy = favorites.filter(m => m.difficulty === 'Easy');
    const medium = favorites.filter(m => m.difficulty === 'Medium');
    const hard = favorites.filter(m => m.difficulty === 'Hard');
    
    // Create a balanced week: mix of difficulties
    const week = [];
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    // Weekday pattern: Easy/Medium meals
    for (let i = 0; i < 5; i++) {
      const pool = i % 2 === 0 ? easy : medium;
      if (pool.length > 0) {
        const random = pool[Math.floor(Math.random() * pool.length)];
        week.push({ day: days[i], meal: random });
      }
    }
    
    // Weekend: Medium/Hard meals (more time to cook)
    if (medium.length > 0) {
      week.push({ day: 'Saturday', meal: medium[Math.floor(Math.random() * medium.length)] });
    }
    if (hard.length > 0) {
      week.push({ day: 'Sunday', meal: hard[Math.floor(Math.random() * hard.length)] });
    } else if (medium.length > 0) {
      week.push({ day: 'Sunday', meal: medium[Math.floor(Math.random() * medium.length)] });
    }
    
    res.json({
      success: true,
      suggestions: week
    });
  } catch (error) {
    console.error('Error generating weekly suggestions:', error);
    res.status(500).json({
      error: 'Failed to generate weekly suggestions',
      message: error.message
    });
  }
});

// POST /api/suggestions/random - Return random meal from favorites
router.post('/random', async (req, res) => {
  try {
    const favorites = await getFavorites();
    const { protein, difficulty, cuisine } = req.body;
    
    let pool = favorites;
    
    // Filter by criteria if provided
    if (protein) {
      pool = pool.filter(m => (m.protein || '').toLowerCase().includes(String(protein).toLowerCase()));
    }
    if (difficulty) {
      pool = pool.filter(m => m.difficulty === difficulty);
    }
    if (cuisine) {
      pool = pool.filter(m => (m.cuisine || '').toLowerCase().includes(String(cuisine).toLowerCase()));
    }
    
    if (pool.length === 0) {
      return res.status(404).json({
        error: 'No meals match the criteria',
        message: 'Try adjusting your filters'
      });
    }
    
    const randomMeal = pool[Math.floor(Math.random() * pool.length)];
    
    res.json({
      success: true,
      meal: randomMeal
    });
  } catch (error) {
    console.error('Error getting random meal:', error);
    res.status(500).json({
      error: 'Failed to get random meal',
      message: error.message
    });
  }
});

module.exports = router;
