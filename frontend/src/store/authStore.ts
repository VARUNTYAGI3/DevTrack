import { create } from 'zustand';
import api from '../utils/api';

interface UserProfile {
  strongestTopic: string;
  weakestTopic: string;
  contestRating: number;
}

export interface User {
  id: string;
  username: string;
  email: string;
  profile: UserProfile;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: any) => Promise<boolean>;
  register: (credentials: any) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  updateContestRating: (rating: number) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/auth/login', credentials);
      const { token, user } = res.data;
      
      localStorage.setItem('token', token);
      set({ token, user, isAuthenticated: true, isLoading: false });
      return true;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  register: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/auth/register', credentials);
      const { token, user } = res.data;

      localStorage.setItem('token', token);
      set({ token, user, isAuthenticated: true, isLoading: false });
      return true;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Registration failed';
      set({ error: message, isLoading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, user: null, isAuthenticated: false, error: null });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      set({ isLoading: false, isAuthenticated: false });
      return;
    }

    try {
      const res = await api.get('/auth/me');
      set({ user: res.data.user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      localStorage.removeItem('token');
      set({ token: null, user: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateContestRating: async (rating) => {
    try {
      const res = await api.put('/profile', { contestRating: rating });
      const currentUser = get().user;
      if (currentUser) {
        set({
          user: {
            ...currentUser,
            profile: {
              ...currentUser.profile,
              contestRating: rating
            }
          }
        });
      }
    } catch (error: any) {
      console.error('Error updating contest rating:', error);
    }
  }
}));
