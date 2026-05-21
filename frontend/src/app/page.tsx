'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '../store/authStore';
import { 
  Code2, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  CalendarRange, 
  TrendingUp, 
  ShieldCheck,
  Zap,
  Activity
} from 'lucide-react';

export default function Home() {
  const { isAuthenticated, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-zinc-800 relative">
      {/* Background Radial Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900/50 via-zinc-950 to-zinc-950 -z-10 pointer-events-none" />

      {/* Top Header Navbar */}
      <header className="border-b border-zinc-900/60 sticky top-0 bg-zinc-950/80 backdrop-blur-md z-40 select-none">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-zinc-100 text-zinc-950 p-2 rounded-xl">
              <Code2 size={18} className="stroke-[2.5]" />
            </div>
            <span className="font-bold text-sm tracking-wide">DevTrack</span>
          </div>

          <nav className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link 
                href="/dashboard" 
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-semibold text-xs rounded-lg transition-colors shadow cursor-pointer"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link 
                  href="/login" 
                  className="text-xs text-zinc-400 hover:text-white transition-colors font-semibold"
                >
                  Sign In
                </Link>
                <Link 
                  href="/signup" 
                  className="px-3.5 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-semibold text-xs rounded-lg transition-colors shadow cursor-pointer"
                >
                  Start Tracking
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-400 font-mono tracking-wide">
          <Zap size={10} className="text-yellow-500 fill-yellow-500 animate-pulse" />
          <span>V1.0 MVP RELEASE IS LIVE</span>
        </div>

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1] max-w-3xl mx-auto">
          Track Your Coding Journey Like a Professional Engineer
        </h1>

        <p className="text-sm md:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed font-normal">
          Monitor progress, analyze weaknesses, and prepare smarter for coding interviews. Log solved problems, schedule spaced revisions, and generate AI Roadmaps.
        </p>

        <div className="flex justify-center pt-4">
          <Link
            href={isAuthenticated ? "/dashboard" : "/signup"}
            className="group px-6 py-3 bg-zinc-100 hover:bg-zinc-250 text-zinc-950 font-bold text-sm rounded-lg transition-colors flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-xl"
          >
            Start Tracking 
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Feature Grid Section */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-zinc-900/60">
        <h2 className="text-center text-xs font-mono uppercase tracking-wider text-zinc-500 mb-10">
          Core Capabilities Built for Developers
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Problems Tracker */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 hover:border-zinc-800 transition-colors space-y-3 relative glow-card">
            <div className="p-2 w-9 h-9 bg-zinc-900 text-zinc-400 rounded-lg flex items-center justify-center border border-zinc-850">
              <CheckCircle2 size={18} />
            </div>
            <h3 className="font-semibold text-sm text-zinc-200">DSA Problem Log</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Track LeetCode, Codeforces, CodeChef, and GeeksforGeeks problems. Organize by topic, difficulty, notes, and solve dates.
            </p>
          </div>

          {/* Card 2: Spaced Repetition */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 hover:border-zinc-800 transition-colors space-y-3 relative glow-card">
            <div className="p-2 w-9 h-9 bg-zinc-900 text-yellow-500 rounded-lg flex items-center justify-center border border-zinc-850">
              <CalendarRange size={18} />
            </div>
            <h3 className="font-semibold text-sm text-zinc-200">Spaced Revision</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Never forget tricky algorithms. Flags questions to reschedule them in 3 days, 1 week, or custom intervals to ensure long-term recall.
            </p>
          </div>

          {/* Card 3: AI Roadmap */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 hover:border-zinc-800 transition-colors space-y-3 relative glow-card">
            <div className="p-2 w-9 h-9 bg-zinc-900 text-indigo-400 rounded-lg flex items-center justify-center border border-zinc-850">
              <Sparkles size={18} />
            </div>
            <h3 className="font-semibold text-sm text-zinc-200">AI Roadmap Generator</h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Input target companies, timelines, and current proficiency levels to generate a week-by-week DSA preparation schedule.
            </p>
          </div>
        </div>
      </section>

      {/* Visual Previews Mockup Section */}
      <section className="max-w-5xl mx-auto px-6 py-12 mb-16">
        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 md:p-8 shadow-2xl relative glow-card overflow-hidden">
          <div className="flex items-center gap-2 mb-6 border-b border-zinc-900 pb-4">
            <div className="w-3 h-3 rounded-full bg-zinc-800" />
            <div className="w-3 h-3 rounded-full bg-zinc-800" />
            <div className="w-3 h-3 rounded-full bg-zinc-800" />
            <span className="text-[10px] text-zinc-600 font-mono ml-2">devtrack.app/dashboard</span>
          </div>

          {/* Mock Dashboard Preview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-zinc-900/60 border border-zinc-850 rounded-xl p-4 space-y-1">
              <span className="text-[9px] text-zinc-500 font-mono block">solved problems</span>
              <span className="text-2xl font-bold text-zinc-200 block">182</span>
              <span className="text-[9px] text-green-500 block">✓ 15 Easy • 120 Med • 47 Hard</span>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-850 rounded-xl p-4 space-y-1">
              <span className="text-[9px] text-zinc-500 font-mono block">consistency streak</span>
              <span className="text-2xl font-bold text-orange-500 block">12 🔥</span>
              <span className="text-[9px] text-zinc-500 block">Active consecutive daily solves</span>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-850 rounded-xl p-4 space-y-1">
              <span className="text-[9px] text-zinc-500 font-mono block">spaced revisions</span>
              <span className="text-2xl font-bold text-yellow-500 block">3</span>
              <span className="text-[9px] text-zinc-500 block">Scheduled tasks due today</span>
            </div>
          </div>

          <div className="mt-6 border-t border-zinc-900 pt-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-zinc-500 font-medium">
            <span>© 2026 DevTrack Platform. Built for engineers.</span>
            <div className="flex gap-4">
              <span>Next.js 15 App Router</span>
              <span>Express.js</span>
              <span>MongoDB</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
