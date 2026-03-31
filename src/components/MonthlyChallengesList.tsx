import React, { useState } from 'react';
import { ArrowLeft, Plus, Calendar, Target, Trophy, Trash2, X, AlertTriangle } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Challenge, ChallengeType } from '../types';

interface MonthlyChallengesListProps {
  type: ChallengeType;
  challenges: Challenge[];
  onBack: () => void;
  onAddNew: () => void;
  onChallengeClick: (challenge: Challenge) => void;
  onDelete: (id: string) => void;
}

export function MonthlyChallengesList({ type, challenges, onBack, onAddNew, onChallengeClick, onDelete }: MonthlyChallengesListProps) {
  const [challengeToDelete, setChallengeToDelete] = useState<string | null>(null);

  const typeLabels = {
    daily: "Today's Challenges",
    weekly: "Weekly Challenges",
    monthly: "Monthly Challenges"
  };

  const typeIcons = {
    daily: <Target className="w-6 h-6" />,
    weekly: <Trophy className="w-6 h-6" />,
    monthly: <Calendar className="w-6 h-6" />
  };

  const typeColors = {
    daily: "bg-primary-container text-on-primary-container",
    weekly: "bg-secondary-container text-on-secondary-container",
    monthly: "bg-tertiary-container text-on-tertiary-container"
  };

  const getTargetDays = () => {
    if (type === 'daily') return 1;
    if (type === 'weekly') return 7;
    return 30;
  };

  return (
    <div className="px-6 pt-8 pb-20 space-y-10 relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 scrapbook-border rounded-xl bg-surface-container-lowest active:translate-x-[2px] active:translate-y-[2px] transition-all"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h2 className="text-3xl font-black text-on-surface tracking-tighter">{typeLabels[type]}</h2>
        </div>
        <button 
          onClick={onAddNew}
          className="p-3 bg-primary text-white scrapbook-border rounded-xl scrapbook-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {/* Challenges List */}
      <div className="space-y-6">
        {challenges.length === 0 ? (
          <div className="bg-surface-container-lowest scrapbook-border p-10 rounded-2xl scrapbook-shadow text-center space-y-4">
            <div className={cn("w-20 h-20 rounded-full flex items-center justify-center mx-auto scrapbook-border", typeColors[type])}>
              {typeIcons[type]}
            </div>
            <h3 className="text-xl font-black">No challenges yet!</h3>
            <p className="font-medium opacity-70">Start your growth journey by creating your first {type === 'daily' ? 'daily' : type === 'weekly' ? 'weekly' : 'monthly'} challenge.</p>
            <button 
              onClick={onAddNew}
              className="px-6 py-3 bg-primary text-white scrapbook-border rounded-xl font-black scrapbook-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
            >
              CREATE CHALLENGE
            </button>
          </div>
        ) : (
          challenges.map((challenge) => (
            <div 
              key={challenge.id} 
              className="relative pt-2 pr-2 cursor-pointer group active:scale-[0.98] transition-all"
              onClick={() => onChallengeClick(challenge)}
            >
              <div className="absolute inset-0 bg-inverse-surface rounded-2xl translate-x-1 translate-y-1"></div>
              <div className="relative bg-surface-container-lowest scrapbook-border rounded-2xl p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className={cn("p-3 scrapbook-border rounded-xl", typeColors[type])}>
                      {typeIcons[type]}
                    </div>
                    <div>
                      <h3 className="text-xl font-black">{challenge.name}</h3>
                      <p className="text-xs font-bold opacity-70 uppercase tracking-wider">{type === 'daily' ? 'Daily' : type === 'weekly' ? 'Weekly' : 'Monthly'} Journey</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setChallengeToDelete(challenge.id);
                      }}
                      className="p-2 text-outline hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <div className="px-3 py-1 bg-secondary-container text-on-secondary-container scrapbook-border rounded-full text-[10px] font-black uppercase">
                      Active
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="p-3 bg-surface-container scrapbook-border rounded-xl">
                    <p className="text-[10px] font-bold opacity-50 uppercase mb-1">Starts</p>
                    <p className="text-sm font-black">{challenge.startDate}</p>
                  </div>
                  <div className="p-3 bg-surface-container scrapbook-border rounded-xl">
                    <p className="text-[10px] font-bold opacity-50 uppercase mb-1">Ends</p>
                    <p className="text-sm font-black">{challenge.endDate}</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase opacity-60">Progress</span>
                    <span className="text-[10px] font-black">
                      {Math.round(((challenge.completedDates?.length || 0) / getTargetDays()) * 100)}%
                    </span>
                  </div>
                  <div className="h-4 bg-surface-container scrapbook-border rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-500 scrapbook-border-r" 
                      style={{ width: `${Math.min(100, ((challenge.completedDates?.length || 0) / getTargetDays()) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Motivation Card */}
      <div className="bg-primary-container text-on-primary-container scrapbook-border p-8 rounded-2xl scrapbook-shadow flex items-center gap-6">
        <Trophy className="w-12 h-12 shrink-0" />
        <div>
          <h4 className="text-lg font-black leading-tight">Keep Blooming!</h4>
          <p className="text-sm font-medium opacity-80">Every small step counts towards your big transformation.</p>
        </div>
      </div>

      {/* Confirmation Modal */}
      {challengeToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-inverse-surface/40 backdrop-blur-sm">
          <div className="relative w-full max-w-sm pt-2 pr-2">
            <div className="absolute inset-0 bg-inverse-surface rounded-3xl translate-x-1.5 translate-y-1.5"></div>
            <div className="relative bg-surface-container-lowest scrapbook-border rounded-3xl p-8 space-y-6">
              <div className="flex items-center gap-4 text-error">
                <div className="p-3 bg-error/10 rounded-2xl">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black tracking-tight">Delete Challenge?</h3>
              </div>
              
              <p className="font-medium text-outline leading-relaxed">
                Are you sure you want to delete this challenge? All your progress and memories will be lost forever.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <button 
                  onClick={() => setChallengeToDelete(null)}
                  className="p-4 scrapbook-border rounded-xl font-black text-sm hover:bg-surface-container transition-colors"
                >
                  CANCEL
                </button>
                <button 
                  onClick={() => {
                    onDelete(challengeToDelete);
                    setChallengeToDelete(null);
                  }}
                  className="p-4 bg-error text-on-error scrapbook-border rounded-xl font-black text-sm scrapbook-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
                >
                  YES, DELETE
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
