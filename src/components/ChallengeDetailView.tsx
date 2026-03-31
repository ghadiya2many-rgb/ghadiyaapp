import React, { useState } from 'react';
import { ArrowLeft, Calendar as CalendarIcon, CheckCircle2, Circle, Check, FileText } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Challenge } from '../types';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';
import { motion, AnimatePresence } from 'motion/react';
import { DailyNoteView } from './DailyNoteView';

interface ChallengeDetailViewProps {
  challenge: Challenge;
  onBack: () => void;
}

export function ChallengeDetailView({ challenge, onBack }: ChallengeDetailViewProps) {
  const { user } = useFirebase();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const start = new Date(challenge.startDate);
  const end = new Date(challenge.endDate);
  
  // Calculate all dates in the range
  const dates: Date[] = [];
  let current = new Date(start);
  while (current <= end) {
    dates.push(new Date(current));
    current.setUTCDate(current.getUTCDate() + 1);
  }

  // Group dates by month for the "big calendar" feel
  const months: { name: string; days: (Date | null)[] }[] = [];
  
  if (challenge.type === 'monthly') {
    // Get unique months in the range
    const uniqueMonths = new Set<string>();
    dates.forEach(date => {
      const monthKey = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
      uniqueMonths.add(monthKey);
    });

    uniqueMonths.forEach(monthKey => {
      const [year, monthIdx] = monthKey.split('-').map(Number);
      const firstDayOfMonth = new Date(Date.UTC(year, monthIdx, 1));
      const lastDayOfMonth = new Date(Date.UTC(year, monthIdx + 1, 0));
      const monthName = firstDayOfMonth.toLocaleString('default', { month: 'long', year: 'numeric' });
      
      const monthDays: (Date | null)[] = [];
      
      // Add padding days for the start of the week
      const startDayOfWeek = firstDayOfMonth.getUTCDay();
      for (let i = 0; i < startDayOfWeek; i++) {
        monthDays.push(null);
      }
      
      // Add all days of the month
      let curr = new Date(firstDayOfMonth);
      while (curr <= lastDayOfMonth) {
        monthDays.push(new Date(curr));
        curr.setUTCDate(curr.getUTCDate() + 1);
      }
      
      months.push({ name: monthName, days: monthDays });
    });
  }

  const typeLabels = {
    daily: "Daily Challenge Progress",
    weekly: "Weekly Challenge Progress",
    monthly: "Monthly Challenge Progress"
  };

  if (selectedDate) {
    return (
      <DailyNoteView 
        challenge={challenge} 
        dateStr={selectedDate} 
        onBack={() => setSelectedDate(null)} 
      />
    );
  }

  const renderDay = (date: Date | null, dIdx: number, isInRange: boolean = true) => {
    if (!date) {
      return (
        <div 
          key={`empty-${dIdx}`}
          className="w-full aspect-[2/3] border border-outline/5 rounded-xl bg-surface-container-lowest/20"
        />
      );
    }

    const dateStr = date.toISOString().split('T')[0];
    const dayNum = date.getUTCDate();
    const isToday = new Date().toISOString().split('T')[0] === dateStr;
    const isCompleted = challenge.completedDates?.includes(dateStr);
    const hasNote = challenge.notes?.[dateStr] && challenge.notes[dateStr].trim().length > 0;

    if (!isInRange) {
      return (
        <div 
          key={dIdx}
          className="w-full aspect-[2/3] border border-outline/10 rounded-xl bg-surface-container-lowest/40 flex flex-col p-1.5 opacity-30"
        >
          <span className="text-[9px] font-medium self-end text-outline/40">
            {dayNum < 10 ? `0${dayNum}` : dayNum}
          </span>
        </div>
      );
    }

    return (
      <div 
        key={dIdx}
        onClick={() => setSelectedDate(dateStr)}
        className={cn(
          "w-full aspect-[2/3] border border-outline/30 rounded-xl flex flex-col relative transition-all cursor-pointer p-1.5",
          isToday 
            ? "bg-primary/5 border-primary/50 z-10" 
            : isCompleted 
              ? "bg-green-50/30 border-green-300" 
              : "bg-white hover:bg-surface-container-lowest"
        )}
      >
        <div className="flex justify-end items-start">
          <span className={cn(
            "text-[9px] font-medium", 
            isToday ? "text-primary" : isCompleted ? "text-green-700" : "text-outline/60"
          )}>
            {dayNum < 10 ? `0${dayNum}` : dayNum}
          </span>
        </div>
        
        <div className="flex-1 flex items-center justify-center relative">
          {hasNote && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-3 h-3 bg-purple-400/30 rounded-full blur-[1px]" />
            </div>
          )}
          <AnimatePresence mode="wait">
            {isCompleted && (
              <motion.div
                key="check"
                initial={{ scale: 0, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="relative z-10"
              >
                <CheckCircle2 className="w-5 h-5 text-green-600" strokeWidth={2.5} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {isToday && (
          <div className="absolute inset-0 border-2 border-primary rounded-xl animate-pulse pointer-events-none opacity-20"></div>
        )}
      </div>
    );
  };

  return (
    <div className="px-6 pt-8 pb-20 space-y-10">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <button 
          onClick={onBack}
          className="p-2 scrapbook-border rounded-xl bg-surface-container-lowest active:translate-x-[2px] active:translate-y-[2px] transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h2 className="text-3xl font-black text-on-surface tracking-tighter leading-none">{challenge.name}</h2>
          <p className="text-xs font-bold opacity-60 uppercase tracking-widest mt-1">{typeLabels[challenge.type]}</p>
        </div>
      </div>

      {/* Calendar View */}
      <div className="space-y-12">
        {challenge.type === 'monthly' ? (
          months.map((month, mIdx) => (
            <div key={month.name} className="relative pt-2 pr-2">
              <div className="absolute inset-0 bg-inverse-surface rounded-3xl translate-x-1.5 translate-y-1.5"></div>
              <div className="relative bg-surface-container-lowest scrapbook-border rounded-3xl p-8 space-y-6">
                <div className="flex flex-col items-center justify-center border-b-2 border-dashed border-outline/20 pb-4 gap-1">
                  <h3 className="text-3xl font-serif italic tracking-tight text-primary">{month.name.split(' ')[0]}</h3>
                  <p className="text-[10px] font-black opacity-40 uppercase tracking-[0.2em]">{month.name.split(' ')[1]}</p>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {/* Day Labels */}
                  {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day, i) => (
                    <div key={i} className="text-center text-[9px] font-black opacity-60 uppercase tracking-tighter">
                      {day}
                    </div>
                  ))}

                  {month.days.map((date, dIdx) => {
                    const isInRange = date ? (date >= start && date <= end) : false;
                    return renderDay(date, dIdx, isInRange);
                  })}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="relative pt-2 pr-2">
            <div className="absolute inset-0 bg-inverse-surface rounded-3xl translate-x-1.5 translate-y-1.5"></div>
            <div className="relative bg-surface-container-lowest scrapbook-border rounded-3xl p-8 space-y-6">
              <div className="flex flex-col items-center justify-center border-b-2 border-dashed border-outline/20 pb-4 gap-1">
                <h3 className="text-3xl font-serif italic tracking-tight text-primary">
                  {challenge.type === 'weekly' ? 'Weekly' : 'Daily'}
                </h3>
                <p className="text-[10px] font-black opacity-40 uppercase tracking-[0.2em]">Goal</p>
              </div>

              <div className={cn(
                "grid gap-2",
                challenge.type === 'weekly' ? "grid-cols-7" : "grid-cols-1 max-w-[100px] mx-auto"
              )}>
                {/* Day Labels for Weekly */}
                {challenge.type === 'weekly' && dates.map((date, i) => (
                  <div key={`label-${i}`} className="text-center text-[9px] font-black opacity-60 uppercase tracking-tighter">
                    {date.toLocaleDateString('default', { weekday: 'short' })}
                  </div>
                ))}

                {dates.map((date, dIdx) => renderDay(date, dIdx, true))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stats Summary */}
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-secondary-container text-on-secondary-container scrapbook-border p-6 rounded-2xl scrapbook-shadow">
            <p className="text-[10px] font-black uppercase opacity-70 mb-1">Total Days</p>
            <p className="text-3xl font-black">{dates.length}</p>
          </div>
          <div className="bg-tertiary-container text-on-tertiary-container scrapbook-border p-6 rounded-2xl scrapbook-shadow">
            <p className="text-[10px] font-black uppercase opacity-70 mb-1">Completed</p>
            <p className="text-3xl font-black">
              {challenge.completedDates?.length || 0}
            </p>
          </div>
        </div>

        {challenge.completedDates?.length === dates.length && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-500 text-white scrapbook-border p-4 rounded-2xl text-center scrapbook-shadow"
          >
            <p className="font-black text-sm uppercase tracking-tight">
              You have completed ur challenge good job! 🥳
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
