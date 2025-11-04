const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middleware/auth');
const {
  chatWithAI,
  getAIStatus
} = require('../controllers/aiController');

// @route   POST /api/ai/chat
// @desc    Chat with AI assistant
// @access  Private
router.post('/chat', authenticateUser, chatWithAI);

// @route   GET /api/ai/status
// @desc    Check AI service status
// @access  Public (no auth required for status check)
router.get('/status', getAIStatus);

module.exports = router;