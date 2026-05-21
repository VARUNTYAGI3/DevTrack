'use client';

import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { useAuthStore } from '../../../store/authStore';
import { StatCardSkeleton } from '../../../components/LoadingSkeleton';
import { 
  User as UserIcon, 
  Mail, 
  Award, 
  Flame, 
  TrendingUp, 
  TrendingDown, 
  Save, 
  CheckCircle,
  Loader2
} from 'lucide-react';

interface ProfileData {
  username: string;
  email: string;
  contestRating: number;
  strongestTopic: string;
  weakestTopic: string;
  activeStreak: number;
  totalSolved: number;
}

export default function ProfilePage() {
  const { checkAuth } = useAuthStore();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [ratingInput, setRatingInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/profile');
      setProfile(res.data);
      setRatingInput(res.data.contestRating.toString());
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleSaveRating = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(false);
    try {
      await api.put('/profile', { contestRating: Number(ratingInput) });
      
      // Update local state
      if (profile) {
        setProfile({
          ...profile,
          contestRating: Number(ratingInput)
        });
      }
      
      // Refresh Auth Store user state
      await checkAuth();

      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 3000);
    } catch (error) {
      console.error('Error updating contest rating:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-28 bg-zinc-950/60 border border-zinc-900 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      </div>
    );
  }

  const initials = profile?.username?.substring(0, 2).toUpperCase() || 'DV';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100">Profile Settings</h1>
        <p className="text-xs text-zinc-500 mt-1">
          Review your calculated DSA strengths, active streaks, and configure competitive programming credentials.
        </p>
      </div>

      {/* Main card */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 shadow-sm flex flex-col sm:flex-row gap-5 items-center relative glow-card">
        <div className="w-16 h-16 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-xl text-zinc-100 select-none">
          {initials}
        </div>
        <div className="text-center sm:text-left space-y-1 overflow-hidden">
          <h2 className="text-lg font-bold text-zinc-200">{profile?.username}</h2>
          <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-4 text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <Mail size={12} /> {profile?.email}
            </span>
            <span className="hidden sm:inline text-zinc-800">|</span>
            <span className="flex items-center gap-1">
              <Award size={12} /> Contest Rating: <span className="font-semibold text-zinc-300">{profile?.contestRating || 0}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Profile Analytics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Solved */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm">
          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider block">Total Problems Solved</span>
          <span className="text-2xl font-bold text-zinc-200 block mt-2">{profile?.totalSolved}</span>
          <span className="text-[10px] text-zinc-500 block mt-2">Log questions in Tracker</span>
        </div>

        {/* Streak */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm">
          <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider block">Active Streak</span>
          <span className="text-2xl font-bold text-orange-500 block mt-2">{profile?.activeStreak} 🔥</span>
          <span className="text-[10px] text-zinc-500 block mt-2">Consecutive days tracking</span>
        </div>

        {/* Strongest Topic */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider block">Strongest Concept</span>
            <span className="text-sm font-bold text-zinc-200 block mt-2 max-w-[120px] truncate">{profile?.strongestTopic}</span>
            <span className="text-[10px] text-zinc-500 block mt-2">Most solved category</span>
          </div>
          <span className="p-2 bg-zinc-900 text-green-500 rounded-lg border border-zinc-850">
            <TrendingUp size={16} />
          </span>
        </div>

        {/* Weakest Topic */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider block">Areas for Focus</span>
            <span className="text-sm font-bold text-zinc-200 block mt-2 max-w-[120px] truncate">{profile?.weakestTopic}</span>
            <span className="text-[10px] text-zinc-500 block mt-2">Needs active revision</span>
          </div>
          <span className="p-2 bg-zinc-900 text-red-500 rounded-lg border border-zinc-850">
            <TrendingDown size={16} />
          </span>
        </div>
      </div>

      {/* Ratings Settings Form */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm max-w-md">
        <h3 className="text-sm font-semibold text-zinc-200 pb-3 border-b border-zinc-900 mb-4">
          Competitive Ratings Configuration
        </h3>

        {successMsg && (
          <div className="mb-4 bg-green-950/20 border border-green-900/50 rounded-lg p-3 flex gap-2 items-center text-xs text-green-400">
            <CheckCircle size={14} className="shrink-0" />
            <span>Profile credentials updated successfully!</span>
          </div>
        )}

        <form onSubmit={handleSaveRating} className="space-y-4">
          <div>
            <label htmlFor="contest-rating" className="block text-[11px] font-medium text-zinc-400 mb-1.5">
              Current Contest Rating (LeetCode / Codeforces / CodeChef)
            </label>
            <input
              id="contest-rating"
              type="number"
              placeholder="e.g. 1650"
              value={ratingInput}
              onChange={(e) => setRatingInput(e.target.value)}
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-700 transition-colors"
              required
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-55"
          >
            {saving ? (
              <Loader2 className="animate-spin" size={13} />
            ) : (
              <>
                <Save size={13} /> Save Rating
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
