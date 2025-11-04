const User = require('../models/User');
const axios = require('axios');

// Link GitHub account to user
const linkGitHubAccount = async (req, res) => {
  try {
    const { githubAccessToken } = req.body;
    const userId = req.user._id;

    console.log('Linking GitHub account for user:', userId);
    console.log('Token provided:', githubAccessToken ? 'Yes' : 'No');

    if (!githubAccessToken) {
      return res.status(400).json({ error: 'GitHub access token is required' });
    }

    // Validate token format
    if (!githubAccessToken.startsWith('ghp_') && !githubAccessToken.startsWith('github_pat_')) {
      return res.status(400).json({ 
        error: 'Invalid GitHub token format. Please use a Personal Access Token starting with "ghp_" or "github_pat_"' 
      });
    }

    console.log('Making GitHub API request...');

    // Verify GitHub token and get user info
    const githubResponse = await axios.get('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${githubAccessToken}`,
        'User-Agent': 'AI-Code-Reviewer',
        'Accept': 'application/vnd.github.v3+json'
      },
      timeout: 10000 // 10 second timeout
    });

    const githubUser = githubResponse.data;
    console.log('GitHub user fetched:', githubUser.login);

    // Check if this GitHub account is already linked to another user
    const existingUser = await User.findOne({ 
      githubId: githubUser.id.toString(),
      _id: { $ne: userId }
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: 'This GitHub account is already linked to another user' 
      });
    }

    // Update user with GitHub info
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        githubUsername: githubUser.login,
        githubAccessToken: githubAccessToken,
        githubId: githubUser.id.toString(),
        photoURL: req.user.photoURL || githubUser.avatar_url
      },
      { new: true }
    );

    console.log('User updated successfully:', updatedUser.githubUsername);

    res.status(200).json({
      success: true,
      message: 'GitHub account linked successfully',
      user: {
        id: updatedUser._id,
        email: updatedUser.email,
        displayName: updatedUser.displayName,
        photoURL: updatedUser.photoURL,
        githubUsername: updatedUser.githubUsername
      }
    });

  } catch (error) {
    console.error('GitHub linking error:', error);
    
    if (error.response) {
      console.error('GitHub API response:', error.response.status, error.response.data);
      
      if (error.response.status === 401) {
        return res.status(400).json({ 
          error: 'Invalid GitHub token. Please check your Personal Access Token.',
          details: 'The token may be expired, revoked, or have insufficient permissions.'
        });
      }
      
      if (error.response.status === 403) {
        return res.status(400).json({ 
          error: 'GitHub API rate limit exceeded or insufficient permissions.',
          details: 'Please wait a moment and try again, or check your token permissions.'
        });
      }
    }
    
    res.status(500).json({ 
      error: 'Failed to link GitHub account',
      message: error.response?.data?.message || error.message,
      details: 'Please ensure your GitHub Personal Access Token is valid and has the required permissions (repo, user:email).'
    });
  }
};

// Get current user profile
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('teams.teamId', 'name description')
      .select('-githubAccessToken'); // Don't send sensitive data

    res.status(200).json({
      success: true,
      user: user
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      error: 'Failed to get user profile',
      message: error.message 
    });
  }
};

// Update user profile
const updateUserProfile = async (req, res) => {
  try {
    const { displayName, preferences } = req.body;
    const userId = req.user._id;

    const updateData = {};
    if (displayName) updateData.displayName = displayName;
    if (preferences) updateData.preferences = { ...req.user.preferences, ...preferences };

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    ).select('-githubAccessToken');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      error: 'Failed to update profile',
      message: error.message 
    });
  }
};

// Get user's GitHub repositories
const getUserRepositories = async (req, res) => {
  try {
    const user = req.user;

    if (!user.githubAccessToken) {
      return res.status(400).json({ error: 'GitHub account not linked' });
    }

    // Fetch repositories from GitHub
    const githubResponse = await axios.get('https://api.github.com/user/repos', {
      headers: {
        Authorization: `token ${user.githubAccessToken}`,
        'User-Agent': 'AI-Code-Reviewer'
      },
      params: {
        sort: 'updated',
        per_page: 100
      }
    });

    const repositories = githubResponse.data.map(repo => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description,
      url: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      isPrivate: repo.private,
      defaultBranch: repo.default_branch,
      updatedAt: repo.updated_at
    }));

    res.status(200).json({
      success: true,
      repositories: repositories
    });

  } catch (error) {
    console.error('Get repositories error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch repositories',
      message: error.response?.data?.message || error.message 
    });
  }
};

module.exports = {
  linkGitHubAccount,
  getUserProfile,
  updateUserProfile,
  getUserRepositories
};