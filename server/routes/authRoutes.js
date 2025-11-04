const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middleware/auth');
const {
  linkGitHubAccount,
  getUserProfile,
  updateUserProfile,
  getUserRepositories
} = require('../controllers/authController');

// @route   POST /api/auth/github/link
// @desc    Link GitHub account to user
// @access  Private
router.post('/github/link', authenticateUser, linkGitHubAccount);

// @route   GET /api/auth/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', authenticateUser, getUserProfile);

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', authenticateUser, updateUserProfile);

// @route   GET /api/auth/repositories
// @desc    Get user's GitHub repositories
// @access  Private
router.get('/repositories', authenticateUser, getUserRepositories);

module.exports = router;