const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, '../data');
const PLANS_FILE = path.join(DATA_DIR, 'weekly-plans.json');

router.get('/', async (req, res) => {
  try {
    const data = await fs.readFile(PLANS_FILE, 'utf8');
    const plans = JSON.parse(data);
    res.json(plans.plans || []);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load plans' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const data = await fs.readFile(PLANS_FILE, 'utf8');
    const plans = JSON.parse(data);
    const plan = plans.plans.find(p => p.id === req.params.id);
    if (!plan) {
      return res.status(404).json({ error: 'Plan not found' });
    }
    res.json(plan);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load plan' });
  }
});

router.post('/', async (req, res) => {
  try {
    const data = await fs.readFile(PLANS_FILE, 'utf8');
    const plans = JSON.parse(data);
    
    const newPlan = {
      id: uuidv4(),
      name: req.body.name || undefined,
      weekStart: req.body.weekStart || new Date().toISOString().split('T')[0],
      days: req.body.days || req.body.meals || {},
      createdAt: new Date().toISOString()
    };
    
    plans.plans.push(newPlan);
    await fs.writeFile(PLANS_FILE, JSON.stringify(plans, null, 2));
    
    res.status(201).json(newPlan);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save plan' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const data = await fs.readFile(PLANS_FILE, 'utf8');
    const plans = JSON.parse(data);
    
    const index = plans.plans.findIndex(p => p.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Plan not found' });
    }
    
    plans.plans[index] = { 
      ...plans.plans[index], 
      ...req.body,
      days: req.body.days || req.body.meals || plans.plans[index].days || plans.plans[index].meals || {},
      updatedAt: new Date().toISOString()
    };
    
    await fs.writeFile(PLANS_FILE, JSON.stringify(plans, null, 2));
    res.json(plans.plans[index]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update plan' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const data = await fs.readFile(PLANS_FILE, 'utf8');
    const plans = JSON.parse(data);
    
    plans.plans = plans.plans.filter(p => p.id !== req.params.id);
    await fs.writeFile(PLANS_FILE, JSON.stringify(plans, null, 2));
    
    res.json({ message: 'Plan deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete plan' });
  }
});

module.exports = router;
