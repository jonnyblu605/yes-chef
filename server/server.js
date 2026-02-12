const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 80;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/meals', require('./routes/meals'));
app.use('/api/suggestions', require('./routes/suggestions'));
app.use('/api/freestyle', require('./routes/freestyle'));
app.use('/api/plans', require('./routes/plans'));
app.use('/api/health', require('./routes/health'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});