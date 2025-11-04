import axios from 'axios';
import { auth } from '@/lib/firebase';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.message,
      data: error.response?.data
    });
    
    if (error.response?.status === 401) {
      console.error('Unauthorized access - user needs to login');
    } else if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
      console.error('Network error - backend might be down');
    }
    
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  linkGitHub: (githubAccessToken: string) =>
    api.post('/auth/github/link', { githubAccessToken }),
  
  getProfile: () =>
    api.get('/auth/profile'),
  
  updateProfile: (data: any) =>
    api.put('/auth/profile', data),
  
  getGitHubRepositories: () =>
    api.get('/auth/repositories'),
};

// Review API calls
export const reviewAPI = {
  createReview: (repoUrl: string, teamId?: string) =>
    api.post('/review', { repoUrl, teamId }),
  
  getReviews: (params?: any) =>
    api.get('/reviews', { params }),
  
  getReview: (id: string) =>
    api.get(`/reviews/${id}`),
  
  getRepositories: (params?: any) =>
    api.get('/repositories', { params }),
  
  getDashboardStats: (params?: any) =>
    api.get('/dashboard/stats', { params }),
};

// Team API calls
export const teamAPI = {
  createTeam: (data: any) =>
    api.post('/teams', data),
  
  getTeams: () =>
    api.get('/teams'),
  
  getTeam: (teamId: string) =>
    api.get(`/teams/${teamId}`),
  
  inviteToTeam: (teamId: string, email: string, role: string = 'member') =>
    api.post(`/teams/${teamId}/invite`, { email, role }),
  
  acceptInvitation: (token: string) =>
    api.post(`/teams/invitations/${token}/accept`),
  
  removeMember: (teamId: string, memberId: string) =>
    api.delete(`/teams/${teamId}/members/${memberId}`),
};

// Test API connection
export const testAPI = async () => {
  try {
    const response = await api.get('/health');
    console.log('API Test Success:', response.data);
    return true;
  } catch (error) {
    console.error('API Test Failed:', error);
    return false;
  }
};

// AI API calls
export const aiAPI = {
  chat: (message: string, conversationHistory?: any[]) =>
    api.post('/ai/chat', { message, conversationHistory }),
  
  getStatus: () =>
    api.get('/ai/status'),
};

export default api;