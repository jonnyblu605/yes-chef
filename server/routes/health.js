const express = require('express');
const router = express.Router();
const openaiService = require('../services/openaiService');

router.get('/', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: '1.0.0'
  });
});

router.get('/ai', async (req, res) => {
  try {
    const health = await openaiService.checkHealth();
    
    if (health.available) {
      res.json({
        status: 'available',
        service: health.service,
        model: health.model
      });
    } else {
      res.status(503).json({
        status: 'unavailable',
        service: health.service,
        error: health.error
      });
    }
  } catch (error) {
    console.error('AI health check failed:', error.message);
    res.status(503).json({
      status: 'unavailable',
      service: 'OpenAI',
      error: error.message
    });
  }
});

module.exports = router;
