const Team = require('../models/Team');
const User = require('../models/User');
const Invitation = require('../models/Invitation');
const crypto = require('crypto');

// Create a new team
const createTeam = async (req, res) => {
  try {
    const { name, description, settings } = req.body;
    const userId = req.user._id;

    console.log('Creating team:', { name, description, userId: userId.toString() });

    if (!name) {
      return res.status(400).json({ error: 'Team name is required' });
    }

    // Create team
    const team = new Team({
      name: name.trim(),
      description: description || '',
      owner: userId,
      members: [{
        userId: userId,
        role: 'owner',
        joinedAt: new Date()
      }],
      settings: settings || {}
    });

    console.log('Saving team to database...');
    await team.save();
    console.log('Team saved successfully:', team._id);

    // Add team to user's teams
    await User.findByIdAndUpdate(userId, {
      $push: {
        teams: {
          teamId: team._id,
          role: 'owner',
          joinedAt: new Date()
        }
      }
    });

    const populatedTeam = await Team.findById(team._id)
      .populate('owner', 'displayName email photoURL')
      .populate('members.userId', 'displayName email photoURL githubUsername');

    res.status(201).json({
      success: true,
      message: 'Team created successfully',
      team: populatedTeam
    });

  } catch (error) {
    console.error('Create team error:', error);
    res.status(500).json({ 
      error: 'Failed to create team',
      message: error.message 
    });
  }
};

// Get user's teams
const getUserTeams = async (req, res) => {
  try {
    const userId = req.user._id;

    const teams = await Team.find({
      'members.userId': userId
    })
    .populate('owner', 'displayName email photoURL')
    .populate('members.userId', 'displayName email photoURL githubUsername')
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      teams: teams
    });

  } catch (error) {
    console.error('Get teams error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch teams',
      message: error.message 
    });
  }
};

// Get team details
const getTeamDetails = async (req, res) => {
  try {
    const { teamId } = req.params;
    const userId = req.user._id;

    const team = await Team.findById(teamId)
      .populate('owner', 'displayName email photoURL')
      .populate('members.userId', 'displayName email photoURL githubUsername');

    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }

    // Check if user is a member
    const isMember = team.members.some(member => 
      member.userId._id.toString() === userId.toString()
    );

    if (!isMember) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.status(200).json({
      success: true,
      team: team
    });

  } catch (error) {
    console.error('Get team details error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch team details',
      message: error.message 
    });
  }
};

// Invite user to team
const inviteToTeam = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { email, role = 'member' } = req.body;
    const userId = req.user._id;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if team exists and user has permission
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }

    const userMembership = team.members.find(member => 
      member.userId.toString() === userId.toString()
    );

    if (!userMembership || !['owner', 'admin'].includes(userMembership.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    // Check if user is already a member
    const invitedUser = await User.findOne({ email });
    if (invitedUser) {
      const isAlreadyMember = team.members.some(member => 
        member.userId.toString() === invitedUser._id.toString()
      );
      
      if (isAlreadyMember) {
        return res.status(400).json({ error: 'User is already a team member' });
      }
    }

    // Check for existing pending invitation
    const existingInvitation = await Invitation.findOne({
      team: teamId,
      email: email,
      status: 'pending'
    });

    if (existingInvitation) {
      return res.status(400).json({ error: 'Invitation already sent' });
    }

    // Create invitation
    const invitation = new Invitation({
      team: teamId,
      invitedBy: userId,
      invitedUser: invitedUser?._id,
      email: email,
      role: role,
      token: crypto.randomBytes(32).toString('hex')
    });

    await invitation.save();

    const populatedInvitation = await Invitation.findById(invitation._id)
      .populate('team', 'name description')
      .populate('invitedBy', 'displayName email');

    // TODO: Send email notification here

    res.status(201).json({
      success: true,
      message: 'Invitation sent successfully',
      invitation: populatedInvitation
    });

  } catch (error) {
    console.error('Invite to team error:', error);
    res.status(500).json({ 
      error: 'Failed to send invitation',
      message: error.message 
    });
  }
};

// Accept team invitation
const acceptInvitation = async (req, res) => {
  try {
    const { token } = req.params;
    const userId = req.user._id;

    const invitation = await Invitation.findOne({
      token: token,
      status: 'pending'
    }).populate('team');

    if (!invitation) {
      return res.status(404).json({ error: 'Invalid or expired invitation' });
    }

    if (invitation.expiresAt < new Date()) {
      invitation.status = 'expired';
      await invitation.save();
      return res.status(400).json({ error: 'Invitation has expired' });
    }

    // Check if invitation is for the current user
    if (invitation.email !== req.user.email) {
      return res.status(403).json({ error: 'This invitation is not for you' });
    }

    // Add user to team
    const team = await Team.findById(invitation.team._id);
    
    // Check if already a member
    const isAlreadyMember = team.members.some(member => 
      member.userId.toString() === userId.toString()
    );

    if (!isAlreadyMember) {
      team.members.push({
        userId: userId,
        role: invitation.role,
        joinedAt: new Date(),
        invitedBy: invitation.invitedBy
      });
      await team.save();

      // Add team to user's teams
      await User.findByIdAndUpdate(userId, {
        $push: {
          teams: {
            teamId: team._id,
            role: invitation.role,
            joinedAt: new Date()
          }
        }
      });
    }

    // Update invitation status
    invitation.status = 'accepted';
    invitation.acceptedAt = new Date();
    await invitation.save();

    res.status(200).json({
      success: true,
      message: 'Invitation accepted successfully',
      team: team
    });

  } catch (error) {
    console.error('Accept invitation error:', error);
    res.status(500).json({ 
      error: 'Failed to accept invitation',
      message: error.message 
    });
  }
};

// Remove team member
const removeMember = async (req, res) => {
  try {
    const { teamId, memberId } = req.params;
    const userId = req.user._id;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }

    // Check permissions
    const userMembership = team.members.find(member => 
      member.userId.toString() === userId.toString()
    );

    if (!userMembership || !['owner', 'admin'].includes(userMembership.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    // Can't remove owner
    const memberToRemove = team.members.find(member => 
      member.userId.toString() === memberId
    );

    if (!memberToRemove) {
      return res.status(404).json({ error: 'Member not found' });
    }

    if (memberToRemove.role === 'owner') {
      return res.status(400).json({ error: 'Cannot remove team owner' });
    }

    // Remove from team
    team.members = team.members.filter(member => 
      member.userId.toString() !== memberId
    );
    await team.save();

    // Remove team from user
    await User.findByIdAndUpdate(memberId, {
      $pull: {
        teams: { teamId: teamId }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Member removed successfully'
    });

  } catch (error) {
    console.error('Remove member error:', error);
    res.status(500).json({ 
      error: 'Failed to remove member',
      message: error.message 
    });
  }
};

module.exports = {
  createTeam,
  getUserTeams,
  getTeamDetails,
  inviteToTeam,
  acceptInvitation,
  removeMember
};