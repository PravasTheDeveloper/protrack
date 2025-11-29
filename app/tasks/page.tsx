'use client';

import React from 'react';
import GlobalTaskBoard from '@/components/features/GlobalTaskBoard';

export default function TasksPage() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-[calc(100vh-4rem)] flex flex-col">
      <div className="shrink-0">
        <h2 className="text-3xl font-bold tracking-tight text-white">Tasks</h2>
        <p className="text-slate-400 font-medium">Manage tasks across all your projects.</p>
      </div>

      <div className="flex-1 min-h-0">
        <GlobalTaskBoard />
      </div>
    </div>
  );
}
