'use client';

import React, { useState } from 'react';
import { useTrackerStore } from '../../../store/trackerStore';
import { Sparkles, Loader2, ArrowRight, BookOpen, Clock, Target, Download } from 'lucide-react';

// Custom Markdown to JSX parser for premium rendering without external dependency overhead
function MarkdownRenderer({ text }: { text: string }) {
  if (!text) return null;

  const lines = text.split('\n');
  return (
    <div className="space-y-3 font-sans text-xs text-zinc-400">
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        // Horizontal Rules
        if (trimmed === '---' || trimmed === '***') {
          return <hr key={idx} className="border-zinc-900 my-5" />;
        }

        // Headers
        if (trimmed.startsWith('# ')) {
          return (
            <h1 key={idx} className="text-xl font-bold text-zinc-100 mt-8 mb-4 tracking-tight border-b border-zinc-900 pb-2">
              {parseInlineMarkdown(trimmed.substring(2))}
            </h1>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={idx} className="text-base font-bold text-zinc-200 mt-6 mb-3 tracking-wide border-b border-zinc-900/50 pb-1">
              {parseInlineMarkdown(trimmed.substring(3))}
            </h2>
          );
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-sm font-bold text-zinc-350 mt-4 mb-2">
              {parseInlineMarkdown(trimmed.substring(4))}
            </h3>
          );
        }

        // Bullet Lists
        if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
          return (
            <div key={idx} className="flex items-start gap-2.5 ml-4 my-1">
              <span className="text-zinc-500 mt-1 shrink-0">•</span>
              <span>{parseInlineMarkdown(trimmed.substring(2))}</span>
            </div>
          );
        }

        // Numbered Lists
        const numMatch = trimmed.match(/^(\d+)\.\s(.*)/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5 ml-4 my-1">
              <span className="font-mono text-zinc-500 shrink-0">{numMatch[1]}.</span>
              <span>{parseInlineMarkdown(numMatch[2])}</span>
            </div>
          );
        }

        // Empty line
        if (!trimmed) {
          return <div key={idx} className="h-2" />;
        }

        // Default Paragraph
        return (
          <p key={idx} className="leading-relaxed mb-3 text-zinc-400">
            {parseInlineMarkdown(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

// Simple regex parser for inline markdown elements (bold, italic, code)
function parseInlineMarkdown(text: string) {
  // Replace bold syntax **text** or __text__
  const parts = [];
  let currentText = text;
  
  // Very basic bold/code segmenter
  const tokenRegex = /(\*\*.*?\*\*|`.*?`)/g;
  const matches = currentText.split(tokenRegex);
  
  return matches.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-bold text-zinc-200">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index} className="bg-zinc-900 border border-zinc-850 px-1.5 py-0.5 rounded font-mono text-[10px] text-zinc-300">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

export default function RoadmapPage() {
  const { roadmap, roadmapLoading, generateRoadmap } = useTrackerStore();
  
  const [form, setForm] = useState({
    targetCompany: '',
    monthsLeft: 3,
    currentSkillLevel: 'Intermediate'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.targetCompany) {
      alert('Please enter a target company.');
      return;
    }
    await generateRoadmap(form);
  };

  const handleDownload = () => {
    if (!roadmap) return;
    const blob = new Blob([roadmap], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DevTrack_${form.targetCompany.replace(/\s+/g, '_')}_Roadmap.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100 flex items-center gap-2">
          AI Preparation Roadmap <Sparkles size={20} className="text-yellow-500" />
        </h1>
        <p className="text-xs text-zinc-500 mt-1">
          Generate an optimized DSA weekly schedule and focused topics customized for your dream company.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Input Form Column */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-semibold text-zinc-200 pb-3 border-b border-zinc-900 flex items-center gap-2">
            Roadmap Parameters
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="target-company" className="block text-[11px] font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                <Target size={12} /> Target Company
              </label>
              <input
                id="target-company"
                type="text"
                placeholder="e.g. Google, Stripe, Microsoft"
                value={form.targetCompany}
                onChange={(e) => setForm({ ...form, targetCompany: e.target.value })}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-700 transition-colors"
                required
              />
            </div>

            <div>
              <label htmlFor="timeline" className="block text-[11px] font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                <Clock size={12} /> Preparation Timeline
              </label>
              <select
                id="timeline"
                value={form.monthsLeft}
                onChange={(e) => setForm({ ...form, monthsLeft: Number(e.target.value) })}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-400 focus:outline-none focus:border-zinc-700 transition-colors cursor-pointer"
              >
                <option value={1}>1 Month (High Intensity)</option>
                <option value={2}>2 Months (Focussed)</option>
                <option value={3}>3 Months (Standard)</option>
                <option value={4}>4 Months (Steady)</option>
                <option value={6}>6 Months (Comprehensive)</option>
              </select>
            </div>

            <div>
              <label htmlFor="skill-level" className="block text-[11px] font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                <BookOpen size={12} /> Current DSA Skill
              </label>
              <select
                id="skill-level"
                value={form.currentSkillLevel}
                onChange={(e) => setForm({ ...form, currentSkillLevel: e.target.value })}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-400 focus:outline-none focus:border-zinc-700 transition-colors cursor-pointer"
              >
                <option value="Beginner">Beginner (No background)</option>
                <option value="Intermediate">Intermediate (Know fundamentals)</option>
                <option value="Advanced">Advanced (Ready to optimization)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={roadmapLoading}
              className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium py-2 rounded-lg text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
            >
              {roadmapLoading ? (
                <>
                  <Loader2 className="animate-spin" size={14} /> Generating...
                </>
              ) : (
                <>
                  Create Prep Roadmap <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Roadmap Display Column */}
        <div className="lg:col-span-2">
          {roadmapLoading ? (
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-8 h-[380px] flex flex-col items-center justify-center text-center animate-pulse">
              <Sparkles size={24} className="text-yellow-500 animate-bounce mb-3" />
              <p className="text-sm font-semibold text-zinc-300">Formulating Prep Schedule...</p>
              <p className="text-xs text-zinc-500 mt-1 max-w-xs leading-relaxed">
                Analyzing company trends and structuring dynamic spaced review timelines.
              </p>
            </div>
          ) : roadmap ? (
            <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 md:p-8 shadow-sm space-y-6 relative">
              <div className="flex justify-between items-center pb-4 border-b border-zinc-900">
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">AI Generation Result</span>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1 px-3 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white rounded-lg text-[10px] font-medium transition-colors cursor-pointer"
                >
                  <Download size={12} /> Download Markdown
                </button>
              </div>

              {/* Renders the markdown content */}
              <div className="prose prose-invert max-w-none">
                <MarkdownRenderer text={roadmap} />
              </div>
            </div>
          ) : (
            <div className="bg-zinc-950/20 border border-dashed border-zinc-800 rounded-xl p-8 py-20 text-center h-[380px] flex flex-col items-center justify-center">
              <div className="p-3 bg-zinc-900 border border-zinc-800 text-zinc-500 rounded-lg mb-4">
                <Sparkles size={24} />
              </div>
              <h3 className="text-sm font-semibold text-zinc-250 mb-1">Create your study roadmap</h3>
              <p className="text-xs text-zinc-500 max-w-xs leading-relaxed">
                Fill in the targets on the left side to get a fully customized DSA training schedule.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
