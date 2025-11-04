# AI Code Reviewer Backend

A minimal Node.js backend for the AI Code Reviewer app that analyzes GitHub repositories using OpenAI API.

## 🚀 Quick Setup

1. **Install dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Configure environment:**
   - Copy `.env` file and update with your credentials:
   ```env
   MONGO_URI=mongodb://localhost:27017/ai-code-reviewer
   OPENAI_API_KEY=your_openai_api_key_here
   PORT=5000
   ```

3. **Start the server:**
   ```bash
   # Development with auto-reload
   npm run dev

   # Production
   npm start
   ```

## 📡 API Endpoints

### POST /api/review
Create a new code review for a GitHub repository.

**Request:**
```json
{
  "repoUrl": "https://github.com/user/repository"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "review_id",
    "repoName": "repository",
    "repoUrl": "https://github.com/user/repository",
    "feedback": "AI generated review...",
    "createdAt": "2023-10-01T12:00:00.000Z",
    "repoDetails": {
      "description": "Repository description",
      "language": "JavaScript",
      "stars": 42
    }
  }
}
```

### GET /api/reviews
Get all saved reviews.

**Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [...]
}
```

### GET /api/health
Health check endpoint.

## 🔧 Features

- ✅ GitHub repository analysis
- ✅ OpenAI integration with fallback mock data
- ✅ MongoDB storage for review history
- ✅ CORS enabled for frontend connection
- ✅ Error handling and validation
- ✅ Environment-based configuration

## 🧪 Testing

Test the API using curl or Postman:

```bash
# Health check
curl http://localhost:5000/api/health

# Create review
curl -X POST http://localhost:5000/api/review \
  -H "Content-Type: application/json" \
  -d '{"repoUrl": "https://github.com/facebook/react"}'

# Get all reviews
curl http://localhost:5000/api/reviews
```