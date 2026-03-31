import React from 'react';
import { ArrowLeft, Edit3, Sparkles, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

interface JournalEntryViewProps {
  entry: any;
  onBack: () => void;
  onEdit: () => void;
}

export function JournalEntryView({ entry, onBack, onEdit }: JournalEntryViewProps) {
  if (!entry) return null;

  return (
    <div className="px-6 pt-8 space-y-8 pb-20">
      <div className="flex items-center justify-between mb-4">
        <button 
          onClick={onBack}
          className="p-2 scrapbook-border rounded-xl bg-surface-container-lowest active:translate-x-[2px] active:translate-y-[2px] transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <button 
          onClick={onEdit}
          className="p-2 scrapbook-border rounded-xl bg-primary text-white scrapbook-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
        >
          <Edit3 className="w-6 h-6" />
        </button>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative pt-4 pr-4"
      >
        <div className="absolute inset-0 bg-inverse-surface rounded-3xl translate-x-1.5 translate-y-1.5"></div>
        <div className="relative bg-surface-container-lowest scrapbook-border rounded-3xl p-8 space-y-8 min-h-[60vh]">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-primary">
              <Calendar className="w-4 h-4" />
              <p className="text-xs font-black uppercase tracking-widest">
                {new Date(entry.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
            <h2 className="text-4xl font-black text-on-surface tracking-tighter leading-none">
              {entry.title || "Untitled Entry"}
            </h2>
          </div>

          <div className="w-full h-[2px] bg-inverse-surface opacity-10"></div>

          <div className="relative">
            {/* Decorative Sparkle */}
            <div className="absolute -top-4 -right-4 p-2 bg-secondary-container scrapbook-border rounded-full rotate-12">
              <Sparkles className="w-4 h-4 text-on-secondary-container" />
            </div>
            
            <p className="text-xl font-medium leading-relaxed text-on-surface whitespace-pre-wrap">
              {entry.content}
            </p>
          </div>

          <div className="pt-10 flex justify-center">
            <div className="px-6 py-2 bg-surface-container scrapbook-border rounded-full border-dashed">
              <span className="text-[10px] font-black text-outline uppercase tracking-[0.2em]">End of Reflection</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
