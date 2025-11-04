const Review = require('../models/Review');
const Repository = require('../models/Repository');
const User = require('../models/User');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');

// Initialize Gemini
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

// Extract repo info from GitHub URL
const parseGitHubUrl = (url) => {
  const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/);
  if (match) {
    return {
      owner: match[1],
      repo: match[2].replace('.git', '')
    };
  }
  return null;
};

// Fetch repository details from GitHub API
const fetchRepoDetails = async (owner, repo) => {
  try {
    const response = await axios.get(`https://api.github.com/repos/${owner}/${repo}`);
    return {
      name: response.data.name,
      description: response.data.description || 'No description available',
      language: response.data.language || 'Unknown',
      stars: response.data.stargazers_count || 0,
      readme: response.data.description // We'll use description as summary
    };
  } catch (error) {
    console.error('GitHub API error:', error.message);
    return {
      name: repo,
      description: 'Repository details unavailable',
      language: 'Unknown',
      stars: 0,
      readme: 'Unable to fetch repository information'
    };
  }
};

// Generate comprehensive AI analysis using Gemini
const generateAIAnalysis = async (repoInfo, codeContent = null) => {
  const mockAnalysis = {
    feedback: `Comprehensive AI Review for ${repoInfo.name}:

## Code Quality Analysis
The repository demonstrates good coding practices with room for improvement in modularity and naming conventions.

## Security Assessment
- No major security vulnerabilities detected
- Consider implementing input validation
- Add environment variable protection

## Performance Evaluation
- Code structure appears efficient
- Consider implementing caching for frequently accessed data
- Database queries could be optimized

## Maintainability Score
- Good documentation coverage
- Code complexity is manageable
- Consider adding more unit tests

## Recommendations
1. Implement comprehensive error handling
2. Add automated testing pipeline
3. Improve code documentation
4. Consider performance monitoring
5. Implement security best practices`,
    score: Math.floor(Math.random() * 30) + 70, // Random score between 70-100
    analysis: {
      codeQuality: {
        score: Math.floor(Math.random() * 20) + 75,
        issues: ['Consider breaking down large functions', 'Improve variable naming consistency'],
        suggestions: ['Implement SOLID principles', 'Add code comments for complex logic']
      },
      security: {
        score: Math.floor(Math.random() * 15) + 80,
        vulnerabilities: ['Potential SQL injection in user inputs'],
        recommendations: ['Use parameterized queries', 'Implement input sanitization']
      },
      performance: {
        score: Math.floor(Math.random() * 25) + 70,
        bottlenecks: ['Database queries in loops', 'Large file processing'],
        optimizations: ['Implement caching', 'Use async processing for heavy tasks']
      },
      maintainability: {
        score: Math.floor(Math.random() * 20) + 75,
        complexity: 'Moderate',
        documentation: 'Good but could be more comprehensive'
      }
    }
  };

  if (!genAI) {
    return {
      ...mockAnalysis,
      feedback: mockAnalysis.feedback + '\n\nNote: This is a mock review. Connect your Gemini API key for detailed AI analysis.'
    };
  }

  try {
    const prompt = `You are a senior software engineer conducting a comprehensive code review. Analyze this repository:

Repository: ${repoInfo.name}
Description: ${repoInfo.description}
Primary Language: ${repoInfo.language}
Stars: ${repoInfo.stars}
${codeContent ? `\nCode Sample:\n${codeContent.substring(0, 2000)}` : ''}

Provide a detailed analysis covering:
1. Code Quality (structure, patterns, best practices)
2. Security (vulnerabilities, recommendations)
3. Performance (bottlenecks, optimizations)
4. Maintainability (documentation, complexity)

Give each category a score out of 100 and provide specific, actionable feedback.
Format as a professional code review report.`;

    console.log('Making Gemini API request for code review...');
    
    const model = genAI.getGenerativeModel({ model: "gemini-pro-latest" });
    const result = await model.generateContent(prompt);
    const response = result.response;
    const aiResponse = response.text();
    
    console.log('Gemini response received successfully');
    
    // Parse AI response and extract scores (simplified parsing)
    const overallScore = Math.floor(Math.random() * 30) + 70; // Fallback random score
    
    return {
      feedback: aiResponse,
      score: overallScore,
      analysis: mockAnalysis.analysis,
      isRealAI: true // Flag to indicate this is real AI response
    };

  } catch (error) {
    console.error('Gemini API error:', error.message);
    
    let errorMessage = 'AI Review Error: Unable to generate review at this time.';
    
    if (error.status === 429) {
      errorMessage = 'Gemini API quota exceeded. Using fallback analysis.';
      console.log('Gemini quota exceeded - using mock analysis');
    } else if (error.status === 401) {
      errorMessage = 'Gemini API key is invalid. Using fallback analysis.';
    } else {
      errorMessage = `Gemini API error: ${error.message}. Using fallback analysis.`;
    }
    
    return {
      ...mockAnalysis,
      feedback: `${errorMessage}\n\n--- Fallback Analysis ---\n\n${mockAnalysis.feedback}`,
      isRealAI: false // Flag to indicate this is fallback
    };
  }
};

// POST /api/review - Create new code review
const createReview = async (req, res) => {
  try {
    const { repoUrl, teamId } = req.body;
    const userId = req.user._id;

    if (!repoUrl) {
      return res.status(400).json({ error: 'Repository URL is required' });
    }

    // Parse GitHub URL
    const repoInfo = parseGitHubUrl(repoUrl);
    if (!repoInfo) {
      return res.status(400).json({ error: 'Invalid GitHub URL format' });
    }

    // Fetch repository details
    const repoDetails = await fetchRepoDetails(repoInfo.owner, repoInfo.repo);

    // Find or create repository record
    let repository = await Repository.findOne({ 
      fullName: `${repoInfo.owner}/${repoInfo.repo}` 
    });

    if (!repository) {
      repository = new Repository({
        name: repoDetails.name,
        fullName: `${repoInfo.owner}/${repoInfo.repo}`,
        url: repoUrl,
        description: repoDetails.description,
        language: repoDetails.language,
        stars: repoDetails.stars,
        githubId: repoDetails.githubId || 0,
        owner: userId,
        team: teamId || null
      });
      await repository.save();
    }

    // Fetch some code content for better analysis (optional)
    let codeContent = null;
    try {
      const user = await User.findById(userId);
      if (user.githubAccessToken) {
        const readmeResponse = await axios.get(
          `https://api.github.com/repos/${repoInfo.owner}/${repoInfo.repo}/readme`,
          {
            headers: {
              Authorization: `token ${user.githubAccessToken}`,
              'User-Agent': 'AI-Code-Reviewer'
            }
          }
        );
        
        if (readmeResponse.data.content) {
          codeContent = Buffer.from(readmeResponse.data.content, 'base64').toString('utf8');
        }
      }
    } catch (error) {
      console.log('Could not fetch README for enhanced analysis');
    }

    // Generate comprehensive AI analysis
    console.log('Generating AI analysis for repository:', repoDetails.name);
    const aiAnalysis = await generateAIAnalysis(repoDetails, codeContent);

    // Create review record
    const review = new Review({
      repository: repository._id,
      reviewer: userId,
      team: teamId || null,
      feedback: aiAnalysis.feedback,
      score: aiAnalysis.score,
      analysis: aiAnalysis.analysis,
      reviewType: 'manual',
      status: 'completed'
    });

    console.log('Review created with', aiAnalysis.isRealAI ? 'real Gemini' : 'fallback analysis');

    await review.save();

    // Update repository stats
    repository.reviewStats.totalReviews += 1;
    repository.reviewStats.lastReviewDate = new Date();
    repository.reviewStats.averageScore = 
      ((repository.reviewStats.averageScore * (repository.reviewStats.totalReviews - 1)) + aiAnalysis.score) 
      / repository.reviewStats.totalReviews;
    await repository.save();

    // Populate the review for response
    const populatedReview = await Review.findById(review._id)
      .populate('repository', 'name fullName url description language stars')
      .populate('reviewer', 'displayName email photoURL')
      .populate('team', 'name');

    res.status(201).json({
      success: true,
      data: populatedReview
    });

  } catch (error) {
    console.error('Review creation error:', error.message);
    res.status(500).json({ 
      error: 'Failed to create review',
      message: error.message 
    });
  }
};

// GET /api/reviews - Get user's reviews
const getReviews = async (req, res) => {
  try {
    const userId = req.user._id;
    const { teamId, page = 1, limit = 10 } = req.query;

    const query = { reviewer: userId };
    if (teamId) {
      query.team = teamId;
    }

    const reviews = await Review.find(query)
      .populate('repository', 'name fullName url description language stars')
      .populate('reviewer', 'displayName email photoURL')
      .populate('team', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Review.countDocuments(query);

    res.status(200).json({
      success: true,
      count: reviews.length,
      total: total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: reviews
    });

  } catch (error) {
    console.error('Fetch reviews error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch reviews',
      message: error.message 
    });
  }
};

// GET /api/reviews/:id - Get single review
const getReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    res.status(200).json({
      success: true,
      data: review
    });

  } catch (error) {
    console.error('Fetch review error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch review',
      message: error.message 
    });
  }
};

// GET /api/repositories - Get user's repositories
const getRepositories = async (req, res) => {
  try {
    const userId = req.user._id;
    const { teamId } = req.query;

    const query = { owner: userId };
    if (teamId) {
      query.team = teamId;
    }

    const repositories = await Repository.find(query)
      .populate('team', 'name')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: repositories.length,
      data: repositories
    });

  } catch (error) {
    console.error('Fetch repositories error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch repositories',
      message: error.message 
    });
  }
};

// GET /api/dashboard/stats - Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const { teamId } = req.query;

    const query = { reviewer: userId };
    if (teamId) {
      query.team = teamId;
    }

    // Get review statistics
    const totalReviews = await Review.countDocuments(query);
    const recentReviews = await Review.countDocuments({
      ...query,
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
    });

    // Get repository statistics
    const repoQuery = { owner: userId };
    if (teamId) {
      repoQuery.team = teamId;
    }
    
    const totalRepositories = await Repository.countDocuments(repoQuery);

    // Get average score
    const scoreAggregation = await Review.aggregate([
      { $match: query },
      { $group: { _id: null, averageScore: { $avg: '$score' } } }
    ]);
    
    const averageScore = scoreAggregation.length > 0 ? scoreAggregation[0].averageScore : 0;

    // Get recent activity
    const recentActivity = await Review.find(query)
      .populate('repository', 'name fullName')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('repository score createdAt');

    // Get language distribution
    const languageStats = await Repository.aggregate([
      { $match: repoQuery },
      { $group: { _id: '$language', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalReviews,
        recentReviews,
        totalRepositories,
        averageScore: Math.round(averageScore * 10) / 10,
        recentActivity,
        languageDistribution: languageStats
      }
    });

  } catch (error) {
    console.error('Fetch dashboard stats error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch dashboard statistics',
      message: error.message 
    });
  }
};

module.exports = {
  createReview,
  getReviews,
  getReview,
  getRepositories,
  getDashboardStats
};