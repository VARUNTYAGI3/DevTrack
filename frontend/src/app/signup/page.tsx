'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import { Code2, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const { register, isAuthenticated, error, isLoading, checkAuth } = useAuthStore();
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setValidationError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username || !formData.email || !formData.password) {
      setValidationError('Please fill in all fields');
      return;
    }
    if (formData.password.length < 6) {
      setValidationError('Password must be at least 6 characters long');
      return;
    }
    const success = await register(formData);
    if (success) {
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-6 text-zinc-100 font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-900/30 via-zinc-950 to-zinc-950 -z-10 pointer-events-none" />

      <div className="w-full max-w-sm">
        {/* Branding header */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-zinc-100 text-zinc-950 p-2.5 rounded-xl mb-4 shadow-sm">
            <Code2 size={24} className="stroke-[2.5]" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">Create your account</h2>
          <p className="text-xs text-zinc-500 mt-1.5 font-medium">
            Start tracking your coding journey like a professional
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl relative glow-card">
          {(error || validationError) && (
            <div className="mb-4 bg-red-950/20 border border-red-900/50 rounded-lg p-3 flex gap-2 items-center text-xs text-red-400">
              <AlertCircle size={14} className="shrink-0" />
              <span>{validationError || error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-xs font-medium text-zinc-400 mb-1.5">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                placeholder="developer_pro"
                value={formData.username}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-medium text-zinc-400 mb-1.5">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium text-zinc-400 mb-1.5">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Min. 6 characters"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 transition-colors"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium py-2 rounded-lg text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow disabled:opacity-55"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <>
                  Register <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-zinc-500 mt-6 font-medium">
          Already have an account?{' '}
          <Link href="/login" className="text-zinc-300 hover:text-white transition-colors underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
