const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middleware/auth');
const {
  createReview,
  getReviews,
  getReview,
  getRepositories,
  getDashboardStats
} = require('../controllers/reviewController');

// @route   POST /api/review
// @desc    Create new code review
// @access  Private
router.post('/review', authenticateUser, createReview);

// @route   GET /api/reviews
// @desc    Get user's reviews
// @access  Private
router.get('/reviews', authenticateUser, getReviews);

// @route   GET /api/reviews/:id
// @desc    Get single review by ID
// @access  Private
router.get('/reviews/:id', authenticateUser, getReview);

// @route   GET /api/repositories
// @desc    Get user's repositories
// @access  Private
router.get('/repositories', authenticateUser, getRepositories);

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private
router.get('/dashboard/stats', authenticateUser, getDashboardStats);

// @route   GET /api/ping
// @desc    Simple ping endpoint for testing
// @access  Public
router.get('/ping', (req, res) => {
  res.json({ success: true, message: 'pong', timestamp: new Date().toISOString() });
});

module.exports = router;