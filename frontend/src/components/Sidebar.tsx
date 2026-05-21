'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '../store/authStore';
import { 
  LayoutDashboard, 
  ListTodo, 
  CalendarRange, 
  BarChart3, 
  Sparkles, 
  User as UserIcon, 
  LogOut, 
  Menu, 
  X,
  Code2
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Problem Tracker', path: '/tracker', icon: ListTodo },
    { name: 'Revision Scheduler', path: '/revisions', icon: CalendarRange },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'AI Roadmap', path: '/roadmap', icon: Sparkles },
    { name: 'Profile', path: '/profile', icon: UserIcon },
  ];

  const handleLogout = () => {
    logout();
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 border-r border-zinc-900 w-64 p-5 select-none justify-between">
      <div>
        {/* Logo */}
        <div className="flex items-center gap-3 px-2 py-4 mb-6">
          <div className="bg-zinc-100 text-zinc-950 p-2 rounded-lg">
            <Code2 size={20} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-semibold text-lg tracking-wide">DevTrack</h1>
            <p className="text-[10px] text-zinc-500 font-mono tracking-wider">PREP PLATFORM</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 group ${
                  isActive 
                    ? 'bg-zinc-900 text-white font-medium shadow-sm border border-zinc-800' 
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/50 border border-transparent'
                }`}
                onClick={() => setIsOpen(false)}
              >
                <Icon 
                  size={18} 
                  className={`transition-colors ${
                    isActive ? 'text-zinc-100' : 'text-zinc-500 group-hover:text-zinc-300'
                  }`} 
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Actions */}
      <div className="border-t border-zinc-900 pt-4 px-2">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center font-semibold text-zinc-200 border border-zinc-700">
            {user?.username?.substring(0, 2).toUpperCase() || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium text-zinc-200 truncate">{user?.username || 'Developer'}</p>
            <p className="text-xs text-zinc-500 truncate">{user?.email || 'dev@track.com'}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-zinc-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent transition-all duration-200"
        >
          <LogOut size={18} className="text-zinc-500 group-hover:text-red-400" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between bg-zinc-950 text-zinc-100 px-5 py-4 border-b border-zinc-900 w-full z-40">
        <div className="flex items-center gap-2">
          <div className="bg-zinc-100 text-zinc-950 p-1.5 rounded-md">
            <Code2 size={16} />
          </div>
          <span className="font-semibold tracking-wide text-sm">DevTrack</span>
        </div>
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className="p-1 text-zinc-400 hover:text-zinc-100 focus:outline-none"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-screen sticky top-0">
        <SidebarContent />
      </div>

      {/* Mobile Menu Backdrop */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <div className={`md:hidden fixed inset-y-0 left-0 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out z-50`}>
        <SidebarContent />
      </div>
    </>
  );
}
