import React from 'react';
import { Calendar, BookOpen, CheckSquare, Settings } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'journals' | 'todo' | 'settings';
  onTabChange: (tab: 'journals' | 'todo' | 'settings') => void;
  title?: string;
}

export function Layout({ children, activeTab, onTabChange, title }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col pb-32">
      <header className="bg-surface-container flex justify-between items-center px-6 py-4 w-full border-b-2 border-inverse-surface sticky top-0 z-50">
        <div className="flex items-center gap-2 min-w-0">
          <Calendar className="w-5 h-5 text-primary flex-shrink-0" />
          <h1 className="font-headline font-bold text-lg text-primary truncate">
            {title || "Sept 24, 2023"}
          </h1>
        </div>
        <div className="flex items-center gap-4">
          {/* Sunflower removed */}
        </div>
      </header>

      <main className="flex-grow">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-8 pt-3 bg-surface-container border-t-2 border-inverse-surface rounded-t-2xl">
        <button
          onClick={() => onTabChange('journals')}
          className={cn(
            "flex flex-col items-center justify-center px-4 py-1.5 transition-all active:translate-x-[2px] active:translate-y-[2px]",
            activeTab === 'journals' 
              ? "bg-primary-container text-on-primary-container scrapbook-border rounded-xl" 
              : "text-outline"
          )}
        >
          <BookOpen className="w-6 h-6" />
          <span className="font-bold text-[10px] mt-1 uppercase tracking-wider">Journals</span>
        </button>

        <button
          onClick={() => onTabChange('todo')}
          className={cn(
            "flex flex-col items-center justify-center px-4 py-1.5 transition-all active:translate-x-[2px] active:translate-y-[2px]",
            activeTab === 'todo' 
              ? "bg-primary-container text-on-primary-container scrapbook-border rounded-xl" 
              : "text-outline"
          )}
        >
          <CheckSquare className="w-6 h-6" />
          <span className="font-bold text-[10px] mt-1 uppercase tracking-wider">To-Do</span>
        </button>

        <button
          onClick={() => onTabChange('settings')}
          className={cn(
            "flex flex-col items-center justify-center px-4 py-1.5 transition-all active:translate-x-[2px] active:translate-y-[2px]",
            activeTab === 'settings' 
              ? "bg-primary-container text-on-primary-container scrapbook-border rounded-xl" 
              : "text-outline"
          )}
        >
          <Settings className="w-6 h-6" />
          <span className="font-bold text-[10px] mt-1 uppercase tracking-wider">Settings</span>
        </button>
      </nav>
    </div>
  );
}
