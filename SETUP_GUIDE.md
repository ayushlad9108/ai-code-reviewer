# 🚀 AI Code Reviewer - Complete Setup Guide

This guide will help you set up a fully dynamic AI Code Reviewer with Firebase authentication, GitHub integration, and team functionality.

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Firebase project
- GitHub OAuth App
- OpenAI API key

## 🔧 Backend Setup

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Environment Configuration
Update `server/.env` with your credentials:

```env
# Database
MONGO_URI=mongodb://localhost:27017/ai-code-reviewer

# OpenAI
OPENAI_API_KEY=your_openai_api_key_here

# Server
PORT=5000
NODE_ENV=development

# Firebase Admin SDK
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Firebase_Private_Key\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

# GitHub OAuth (for backend GitHub API access)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# JWT Secret
JWT_SECRET=your_jwt_secret_key_here
```

### 3. Start Backend Server
```bash
npm run dev
```

## 🎨 Frontend Setup

### 1. Install Dependencies
```bash
cd aura-code-review-main
npm install
```

### 2. Environment Configuration
Update `aura-code-review-main/.env`:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# API Configuration
VITE_API_URL=http://localhost:5000/api
```

### 3. Start Frontend Server
```bash
npm run dev
```

## 🔥 Firebase Setup

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication
4. Enable Google and GitHub providers
5. Add your domain to authorized domains

### 2. Get Firebase Config
1. Go to Project Settings > General
2. Scroll down to "Your apps"
3. Click "Web app" and copy the config
4. Update your frontend `.env` file

### 3. Generate Service Account Key
1. Go to Project Settings > Service Accounts
2. Click "Generate new private key"
3. Download the JSON file
4. Extract the values for your backend `.env`

## 🐙 GitHub OAuth Setup

### 1. Create GitHub OAuth App
1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Click "New OAuth App"
3. Fill in the details:
   - Application name: AI Code Reviewer
   - Homepage URL: http://localhost:3000
   - Authorization callback URL: http://localhost:3000
4. Copy Client ID and Client Secret

### 2. Configure Firebase
1. In Firebase Console, go to Authentication > Sign-in method
2. Enable GitHub provider
3. Add your GitHub Client ID and Client Secret

## 🤖 OpenAI Setup

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Create an API key
3. Add it to your backend `.env` file

## 🗄️ MongoDB Setup

### Local MongoDB
```bash
# Install MongoDB
# macOS
brew install mongodb-community

# Ubuntu
sudo apt install mongodb

# Start MongoDB
mongod
```

### MongoDB Atlas (Cloud)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Get connection string
4. Update `MONGO_URI` in backend `.env`

## 🚀 Running the Application

### 1. Start Backend (Terminal 1)
```bash
cd server
npm run dev
```

### 2. Start Frontend (Terminal 2)
```bash
cd aura-code-review-main
npm run dev
```

### 3. Access the Application
- Frontend: http://localhost:3000 (or the port shown by Vite)
- Backend API: http://localhost:5000/api
- Health Check: http://localhost:5000/api/health

## ✨ Features Available

### 🔐 Authentication
- ✅ Google Sign-in
- ✅ GitHub Sign-in
- ✅ Email/Password Sign-up
- ✅ Protected routes

### 📊 Dashboard
- ✅ Dynamic user statistics
- ✅ Recent activity
- ✅ Repository overview
- ✅ Review metrics

### 🔍 Code Reviews
- ✅ AI-powered analysis
- ✅ Comprehensive scoring
- ✅ Security assessment
- ✅ Performance evaluation
- ✅ GitHub integration

### 👥 Team Management
- ✅ Create teams
- ✅ Invite members
- ✅ Role-based permissions
- ✅ Team repositories

### 📁 Repository Management
- ✅ GitHub repository sync
- ✅ Automatic detection
- ✅ Review history
- ✅ Statistics tracking

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/github/link` - Link GitHub account
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `GET /api/auth/repositories` - Get GitHub repos

### Reviews
- `POST /api/review` - Create review
- `GET /api/reviews` - Get user reviews
- `GET /api/reviews/:id` - Get specific review
- `GET /api/dashboard/stats` - Get dashboard stats

### Teams
- `POST /api/teams` - Create team
- `GET /api/teams` - Get user teams
- `POST /api/teams/:id/invite` - Invite member
- `DELETE /api/teams/:id/members/:memberId` - Remove member

## 🐛 Troubleshooting

### Common Issues

1. **Firebase Authentication Error**
   - Check Firebase config in frontend `.env`
   - Verify authorized domains in Firebase Console

2. **Backend Connection Error**
   - Ensure MongoDB is running
   - Check backend `.env` configuration
   - Verify Firebase Admin SDK credentials

3. **GitHub Integration Issues**
   - Check GitHub OAuth app configuration
   - Verify callback URLs
   - Ensure GitHub provider is enabled in Firebase

4. **OpenAI API Errors**
   - Verify API key is correct
   - Check OpenAI account billing
   - Monitor rate limits

### Environment Variables Checklist

**Backend (.env):**
- [ ] MONGO_URI
- [ ] OPENAI_API_KEY
- [ ] FIREBASE_PROJECT_ID
- [ ] FIREBASE_PRIVATE_KEY
- [ ] FIREBASE_CLIENT_EMAIL
- [ ] GITHUB_CLIENT_ID
- [ ] GITHUB_CLIENT_SECRET
- [ ] JWT_SECRET

**Frontend (.env):**
- [ ] VITE_FIREBASE_API_KEY
- [ ] VITE_FIREBASE_AUTH_DOMAIN
- [ ] VITE_FIREBASE_PROJECT_ID
- [ ] VITE_FIREBASE_STORAGE_BUCKET
- [ ] VITE_FIREBASE_MESSAGING_SENDER_ID
- [ ] VITE_FIREBASE_APP_ID
- [ ] VITE_API_URL

## 🎯 Next Steps

1. **Deploy to Production**
   - Set up hosting (Vercel, Netlify for frontend)
   - Deploy backend (Railway, Render, or AWS)
   - Configure production environment variables

2. **Enhanced Features**
   - Email notifications for team invites
   - Webhook integration for automatic reviews
   - Advanced analytics and reporting
   - Code quality trends over time

3. **Security Enhancements**
   - Rate limiting
   - Input validation
   - CORS configuration
   - Security headers

## 📞 Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify all environment variables are set correctly
3. Check browser console and server logs for errors
4. Ensure all services (MongoDB, Firebase, GitHub) are properly configured

Your AI Code Reviewer is now fully dynamic with authentication, GitHub integration, and team functionality! 🎉