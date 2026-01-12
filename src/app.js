// Main Express app setup
const express = require('express');
const path = require('path');
const refineRoutes = require('./routes/refine.route');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS - allowing all origins for now
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
});

// Routes
app.get('/', (req, res) => {
  const indexPath = path.resolve(__dirname, '../public/index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      console.error('Error serving index.html:', err);
      res.status(500).send('Error loading page. Please check server logs.');
    }
  });
});

app.use(express.static(path.join(__dirname, '../public')));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Multi-Modal Prompt Refinement System is running' });
});

app.get('/api/info', (req, res) => {
  res.json({ 
    message: 'Multi-Modal Prompt Refinement System',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      refine: '/api/refine (POST)',
      info: '/api/info'
    }
  });
});

app.use('/api/refine', refineRoutes);

// Error handling
app.use((req, res, next) => {
  res.status(404).json({
    error: 'Route not found',
    message: `The requested route ${req.method} ${req.path} does not exist.`,
    availableEndpoints: {
      health: 'GET /health',
      refine: 'POST /api/refine'
    }
  });
});

app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: 'File too large',
      message: 'The uploaded file exceeds the maximum allowed size.'
    });
  }
  
  if (err.isJoi) {
    return res.status(400).json({
      error: 'Validation error',
      message: err.details[0].message
    });
  }
  
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    message: 'An unexpected error occurred while processing your request.'
  });
});

app.listen(PORT, () => {
  console.log(`Multi-Modal Prompt Refinement System running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Refine endpoint: http://localhost:${PORT}/api/refine`);
});

module.exports = app;

