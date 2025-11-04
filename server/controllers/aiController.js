const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

// POST /api/ai/chat - AI Chat functionality
const chatWithAI = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    const userId = req.user._id;

    console.log('AI Chat request from user:', userId.toString());
    console.log('Message:', message);

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Always provide a helpful response, even if Gemini fails
    const fallbackResponse = `I'm here to help with your code review needs! 

**Your Question:** "${message}"

**I can assist with:**
- Code review and analysis
- Best practices and recommendations  
- Bug detection and fixes
- Performance optimization
- Security improvements
- Architecture suggestions

**Suggestion:** Try creating a code review by adding a GitHub repository URL - that system provides comprehensive analysis and works reliably.

**Note:** I'm currently using fallback responses. For full AI capabilities, please ensure your Gemini API key is properly configured.`;

    if (!genAI) {
      return res.status(200).json({
        success: true,
        response: fallbackResponse,
        fallback: true,
        error: 'Gemini API key not configured'
      });
    }

    // Try to use Gemini
    try {
      console.log('Attempting Gemini request...');
      
      const conversationContext = `You are an AI Code Review Assistant. Help with: code review, best practices, bug detection, performance, security, architecture.

Previous conversation: ${conversationHistory.slice(-5).map(msg => `${msg.role}: ${msg.content}`).join('\n')}

Current message: ${message}

Provide helpful, concise, actionable advice.`;

      // Use only the working model
      const modelsToTry = [
        "gemini-pro-latest"
      ];
      
      for (const modelName of modelsToTry) {
        try {
          console.log(`Trying model: ${modelName}`);
          const model = genAI.getGenerativeModel({ model: modelName });
          const result = await model.generateContent(conversationContext);
          const response = result.response;
          const aiResponse = response.text();
          
          console.log(`Success with model: ${modelName}`);
          return res.status(200).json({
            success: true,
            response: aiResponse,
            model: modelName
          });
        } catch (modelError) {
          console.log(`Model ${modelName} failed:`, modelError.message);
          continue;
        }
      }
      
      // If all models failed, use fallback
      throw new Error('All Gemini models failed');
      
    } catch (geminiError) {
      console.log('Gemini failed:', geminiError.message);
      
      // Check if it's a quota error
      if (geminiError.message.includes('quota') || geminiError.message.includes('Quota')) {
        return res.status(200).json({
          success: true,
          response: `🚀 **Gemini AI is configured and working!** 

Your question: "${message}"

⚠️ **Temporary Rate Limit:** You've reached the free tier limit (2 requests per minute). Please wait about 1 minute and try again.

**While you wait, try:**
- Creating a code review (works independently)
- Exploring the dashboard features
- Setting up your GitHub repositories

**Gemini will be ready again in ~60 seconds!**`,
          quota_exceeded: true,
          model: "gemini-pro-latest"
        });
      }
      
      return res.status(200).json({
        success: true,
        response: fallbackResponse,
        fallback: true,
        error: geminiError.message
      });
    }

  } catch (error) {
    console.error('AI Chat error:', error);
    
    return res.status(200).json({
      success: true,
      response: `I'm experiencing technical difficulties, but I'm still here to help with code reviews and development questions.

**Your Question:** "${req.body.message || 'No message provided'}"

**Try:** Creating a code review with a GitHub repository URL for comprehensive analysis.`,
      fallback: true,
      error: error.message
    });
  }
};

// GET /api/ai/status - Check AI service status
const getAIStatus = async (req, res) => {
  try {
    const status = {
      geminiConfigured: !!genAI,
      available: !!genAI,
      fallbackAvailable: true
    };

    if (genAI) {
      try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro-latest" });
        const result = await model.generateContent("Hello");
        status.connectionTest = 'success';
        status.message = 'Gemini API is working normally';
        status.model = 'gemini-pro-latest';
      } catch (error) {
        status.connectionTest = 'failed';
        status.error = error.message;
        status.message = 'Gemini unavailable - using fallback responses';
        status.model = 'fallback';
      }
    } else {
      status.message = 'Gemini not configured - using fallback responses';
      status.model = 'fallback';
    }

    res.status(200).json({
      success: true,
      status: status
    });

  } catch (error) {
    console.error('AI Status check error:', error);
    res.status(500).json({ 
      error: 'Failed to check AI status',
      message: error.message 
    });
  }
};

module.exports = {
  chatWithAI,
  getAIStatus
};