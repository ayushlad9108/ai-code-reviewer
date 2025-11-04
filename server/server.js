const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const admin = require('firebase-admin');

// Load environment variables first
dotenv.config();

// Environment variables loaded

// Route imports (after env is loaded)
const reviewRoutes = require('./routes/reviewRoutes');
const authRoutes = require('./routes/authRoutes');
const teamRoutes = require('./routes/teamRoutes');
const aiRoutes = require('./routes/aiRoutes');

// Environment variables are loaded above

// Connect to MongoDB
connectDB();

const app = express();

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api', limiter);

// CORS middleware
app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://127.0.0.1:3000', 
    'http://localhost:5173',
    'http://localhost:8080',
    'http://127.0.0.1:8080'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Public routes (no authentication required)
app.use('/api', reviewRoutes);

// Protected routes (authentication required)
app.use('/api/auth', authRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/ai', aiRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AI Code Reviewer API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    cors: 'enabled',
    mongodb: 'connected'
  });
});

// Test endpoint for debugging
app.get('/api/test', (req, res) => {
  const firebaseStatus = admin.apps.length > 0 ? 'initialized' : 'not configured';
  
  res.status(200).json({
    success: true,
    message: 'Test endpoint working',
    firebase: firebaseStatus,
    mongodb: 'connected',
    timestamp: new Date().toISOString(),
    headers: {
      origin: req.get('origin'),
      userAgent: req.get('user-agent')
    }
  });
});

// Public status endpoint
app.get('/api/status', (req, res) => {
  const firebaseStatus = admin.apps.length > 0 ? 'configured' : 'not configured';
  
  res.status(200).json({
    success: true,
    services: {
      api: 'running',
      mongodb: 'connected',
      firebase: firebaseStatus
    },
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// Handle undefined routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
});