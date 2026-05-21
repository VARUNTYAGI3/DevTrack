'use client';

import React from 'react';
import ProtectedRoute from '../../components/ProtectedRoute';
import Sidebar from '../../components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="flex flex-col md:flex-row min-h-screen bg-zinc-950 text-zinc-100">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto h-screen p-6 md:p-8">
          <div className="max-w-6xl mx-auto space-y-8 pb-10">
            {children}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
