import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Repository {
  id: string;
  name: string;
  owner: string;
  language: string;
  lastReviewed: string;
  webhookActive: boolean;
  stars: number;
}

export interface Review {
  id: string;
  repoId: string;
  repoName: string;
  commitHash: string;
  commitMessage: string;
  score: number;
  date: string;
  author: string;
  status: 'completed' | 'pending' | 'failed';
  issuesFound: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  githubConnected: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  role: string;
  score: number;
  reviewsCount: number;
}

interface AppState {
  user: User | null;
  repositories: Repository[];
  reviews: Review[];
  selectedReview: Review | null;
  teamMembers: TeamMember[];
  isLoading: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setRepositories: (repos: Repository[]) => void;
  setReviews: (reviews: Review[]) => void;
  setSelectedReview: (review: Review | null) => void;
  setTeamMembers: (members: TeamMember[]) => void;
  setIsLoading: (loading: boolean) => void;
  addRepository: (repo: Repository) => void;
  removeRepository: (repoId: string) => void;
  triggerReview: (repoId: string) => Promise<void>;
}

// Mock data
const mockUser: User = {
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
  githubConnected: true,
};

const mockRepositories: Repository[] = [
  {
    id: '1',
    name: 'react-dashboard',
    owner: 'johndoe',
    language: 'TypeScript',
    lastReviewed: '2024-01-15',
    webhookActive: true,
    stars: 234,
  },
  {
    id: '2',
    name: 'api-gateway',
    owner: 'johndoe',
    language: 'Python',
    lastReviewed: '2024-01-14',
    webhookActive: true,
    stars: 567,
  },
  {
    id: '3',
    name: 'mobile-app',
    owner: 'johndoe',
    language: 'JavaScript',
    lastReviewed: '2024-01-10',
    webhookActive: false,
    stars: 89,
  },
];

const mockReviews: Review[] = [
  {
    id: '1',
    repoId: '1',
    repoName: 'johndoe/react-dashboard',
    commitHash: 'a3f8c9d',
    commitMessage: 'feat: Add new dashboard layout',
    score: 92,
    date: '2024-01-15',
    author: 'John Doe',
    status: 'completed',
    issuesFound: 3,
  },
  {
    id: '2',
    repoId: '2',
    repoName: 'johndoe/api-gateway',
    commitHash: 'b7e2a1f',
    commitMessage: 'fix: Handle edge cases in auth',
    score: 88,
    date: '2024-01-14',
    author: 'Jane Smith',
    status: 'completed',
    issuesFound: 5,
  },
  {
    id: '3',
    repoId: '1',
    repoName: 'johndoe/react-dashboard',
    commitHash: 'c9d4e8a',
    commitMessage: 'refactor: Optimize rendering',
    score: 95,
    date: '2024-01-13',
    author: 'John Doe',
    status: 'completed',
    issuesFound: 1,
  },
];

const mockTeamMembers: TeamMember[] = [
  {
    id: '1',
    name: 'John Doe',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    role: 'Senior Developer',
    score: 94,
    reviewsCount: 45,
  },
  {
    id: '2',
    name: 'Jane Smith',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
    role: 'Lead Engineer',
    score: 96,
    reviewsCount: 52,
  },
  {
    id: '3',
    name: 'Bob Johnson',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
    role: 'Full Stack Developer',
    score: 89,
    reviewsCount: 38,
  },
];

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: mockUser,
      repositories: mockRepositories,
      reviews: mockReviews,
      selectedReview: null,
      teamMembers: mockTeamMembers,
      isLoading: false,

      setUser: (user) => set({ user }),
      setRepositories: (repositories) => set({ repositories }),
      setReviews: (reviews) => set({ reviews }),
      setSelectedReview: (selectedReview) => set({ selectedReview }),
      setTeamMembers: (teamMembers) => set({ teamMembers }),
      setIsLoading: (isLoading) => set({ isLoading }),
      
      addRepository: (repo) => set((state) => ({
        repositories: [...state.repositories, repo],
      })),
      
      removeRepository: (repoId) => set((state) => ({
        repositories: state.repositories.filter((r) => r.id !== repoId),
      })),
      
      triggerReview: async (repoId) => {
        set({ isLoading: true });
        // Mock API call
        await new Promise((resolve) => setTimeout(resolve, 2000));
        set({ isLoading: false });
      },
    }),
    {
      name: 'ai-code-reviewer-storage',
      partialize: (state) => ({ user: state.user }),
    }
  )
);
