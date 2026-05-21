import { create } from 'zustand';
import api from '../utils/api';

export interface Problem {
  _id: string;
  name: string;
  platform: 'LeetCode' | 'CodeChef' | 'Codeforces' | 'GeeksforGeeks';
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  notes?: string;
  revisionStatus: 'None' | 'For Revision' | 'Revised';
  solvedAt: string;
}

export interface RevisionTask {
  _id: string;
  problemId: Problem;
  scheduledDate: string;
  status: 'Pending' | 'Completed';
  notes?: string;
}

interface DashboardStats {
  totalSolved: number;
  difficultyDistribution: {
    easy: number;
    medium: number;
    hard: number;
  };
  platformStats: Record<string, number>;
  topicStats: Record<string, number>;
  currentStreak: number;
  weeklyConsistency: { day: string; date: string; count: number }[];
  upcomingRevisionsCount: number;
  heatmapData: { date: string; count: number }[];
}

interface TrackerState {
  problems: Problem[];
  problemsLoading: boolean;
  stats: DashboardStats | null;
  statsLoading: boolean;
  
  // Revisions
  revisions: {
    overdue: RevisionTask[];
    today: RevisionTask[];
    upcoming: RevisionTask[];
    completed: RevisionTask[];
  };
  revisionsLoading: boolean;

  // AI Roadmap
  roadmap: string | null;
  roadmapLoading: boolean;

  // Filters
  filters: {
    search: string;
    topic: string;
    difficulty: string;
    platform: string;
  };

  setFilter: (key: string, value: string) => void;
  resetFilters: () => void;

  // Actions
  fetchProblems: () => Promise<void>;
  addProblem: (problemData: Omit<Problem, '_id' | 'solvedAt'> & { solvedAt?: string }) => Promise<boolean>;
  updateProblem: (id: string, problemData: Partial<Problem>) => Promise<boolean>;
  deleteProblem: (id: string) => Promise<boolean>;
  fetchStats: () => Promise<void>;
  
  // Revisions Actions
  fetchRevisions: () => Promise<void>;
  completeRevisionTask: (id: string) => Promise<boolean>;
  rescheduleRevisionTask: (id: string, newDate: string) => Promise<boolean>;

  // AI Actions
  generateRoadmap: (inputs: { targetCompany: string; monthsLeft: number; currentSkillLevel: string }) => Promise<void>;
}

export const useTrackerStore = create<TrackerState>((set, get) => ({
  problems: [],
  problemsLoading: false,
  stats: null,
  statsLoading: false,

  revisions: {
    overdue: [],
    today: [],
    upcoming: [],
    completed: []
  },
  revisionsLoading: false,

  roadmap: null,
  roadmapLoading: false,

  filters: {
    search: '',
    topic: '',
    difficulty: '',
    platform: '',
  },

  setFilter: (key, value) => {
    set((state) => ({
      filters: {
        ...state.filters,
        [key]: value
      }
    }));
    get().fetchProblems();
  },

  resetFilters: () => {
    set({
      filters: {
        search: '',
        topic: '',
        difficulty: '',
        platform: ''
      }
    });
    get().fetchProblems();
  },

  fetchProblems: async () => {
    set({ problemsLoading: true });
    try {
      const { search, topic, difficulty, platform } = get().filters;
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (topic) params.topic = topic;
      if (difficulty) params.difficulty = difficulty;
      if (platform) params.platform = platform;

      const res = await api.get('/problems', { params });
      set({ problems: res.data, problemsLoading: false });
    } catch (error) {
      console.error('Error fetching problems:', error);
      set({ problemsLoading: false });
    }
  },

  addProblem: async (problemData) => {
    try {
      await api.post('/problems', problemData);
      get().fetchProblems();
      get().fetchStats();
      get().fetchRevisions();
      return true;
    } catch (error) {
      console.error('Error adding problem:', error);
      return false;
    }
  },

  updateProblem: async (id, problemData) => {
    try {
      await api.put(`/problems/${id}`, problemData);
      get().fetchProblems();
      get().fetchStats();
      get().fetchRevisions();
      return true;
    } catch (error) {
      console.error('Error updating problem:', error);
      return false;
    }
  },

  deleteProblem: async (id) => {
    try {
      await api.delete(`/problems/${id}`);
      get().fetchProblems();
      get().fetchStats();
      get().fetchRevisions();
      return true;
    } catch (error) {
      console.error('Error deleting problem:', error);
      return false;
    }
  },

  fetchStats: async () => {
    set({ statsLoading: true });
    try {
      const res = await api.get('/problems/stats');
      set({ stats: res.data, statsLoading: false });
    } catch (error) {
      console.error('Error fetching dashboard statistics:', error);
      set({ statsLoading: false });
    }
  },

  fetchRevisions: async () => {
    set({ revisionsLoading: true });
    try {
      const res = await api.get('/revisions');
      set({ revisions: res.data, revisionsLoading: false });
    } catch (error) {
      console.error('Error fetching revisions:', error);
      set({ revisionsLoading: false });
    }
  },

  completeRevisionTask: async (id) => {
    try {
      await api.post(`/revisions/${id}/complete`);
      get().fetchRevisions();
      get().fetchStats();
      get().fetchProblems();
      return true;
    } catch (error) {
      console.error('Error completing revision task:', error);
      return false;
    }
  },

  rescheduleRevisionTask: async (id, newDate) => {
    try {
      await api.post(`/revisions/${id}/reschedule`, { newDate });
      get().fetchRevisions();
      get().fetchStats();
      get().fetchProblems();
      return true;
    } catch (error) {
      console.error('Error rescheduling revision task:', error);
      return false;
    }
  },

  generateRoadmap: async (inputs) => {
    set({ roadmapLoading: true, roadmap: null });
    try {
      const res = await api.post('/ai/roadmap', inputs);
      set({ roadmap: res.data.roadmap, roadmapLoading: false });
    } catch (error) {
      console.error('Error generating AI roadmap:', error);
      set({ roadmapLoading: false, roadmap: 'Failed to generate roadmap. Please verify server connection.' });
    }
  }
}));
