const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middleware/auth');
const {
  createTeam,
  getUserTeams,
  getTeamDetails,
  inviteToTeam,
  acceptInvitation,
  removeMember
} = require('../controllers/teamController');

// @route   POST /api/teams
// @desc    Create a new team
// @access  Private
router.post('/', authenticateUser, createTeam);

// @route   GET /api/teams
// @desc    Get user's teams
// @access  Private
router.get('/', authenticateUser, getUserTeams);

// @route   GET /api/teams/:teamId
// @desc    Get team details
// @access  Private
router.get('/:teamId', authenticateUser, getTeamDetails);

// @route   POST /api/teams/:teamId/invite
// @desc    Invite user to team
// @access  Private
router.post('/:teamId/invite', authenticateUser, inviteToTeam);

// @route   POST /api/teams/invitations/:token/accept
// @desc    Accept team invitation
// @access  Private
router.post('/invitations/:token/accept', authenticateUser, acceptInvitation);

// @route   DELETE /api/teams/:teamId/members/:memberId
// @desc    Remove team member
// @access  Private
router.delete('/:teamId/members/:memberId', authenticateUser, removeMember);

module.exports = router;