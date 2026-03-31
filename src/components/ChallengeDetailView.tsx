import React from 'react';
import { ArrowLeft, Calendar as CalendarIcon, CheckCircle2, Circle, Check } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { MonthlyChallenge } from '../types';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';
import { motion, AnimatePresence } from 'motion/react';

interface ChallengeDetailViewProps {
  challenge: MonthlyChallenge;
  onBack: () => void;
}

export function ChallengeDetailView({ challenge, onBack }: ChallengeDetailViewProps) {
  const { user } = useFirebase();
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
  const months: { name: string; days: Date[] }[] = [];
  dates.forEach(date => {
    const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });
    let month = months.find(m => m.name === monthName);
    if (!month) {
      month = { name: monthName, days: [] };
      months.push(month);
    }
    month.days.push(date);
  });

  const toggleDate = async (dateStr: string) => {
    if (!user) return;
    
    try {
      const challengeRef = doc(db, 'users', user.uid, 'challenges', challenge.id);
      const isCompleted = challenge.completedDates?.includes(dateStr);
      
      await updateDoc(challengeRef, {
        completedDates: isCompleted ? arrayRemove(dateStr) : arrayUnion(dateStr)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/challenges/${challenge.id}`);
    }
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
          <p className="text-xs font-bold opacity-60 uppercase tracking-widest mt-1">Monthly Challenge Progress</p>
        </div>
      </div>

      {/* Calendar View */}
      <div className="space-y-12">
        {months.map((month, mIdx) => (
          <div key={month.name} className="relative pt-2 pr-2">
            <div className="absolute inset-0 bg-inverse-surface rounded-3xl translate-x-1.5 translate-y-1.5"></div>
            <div className="relative bg-surface-container-lowest scrapbook-border rounded-3xl p-8 space-y-6">
              <div className="flex items-center justify-between border-b-2 border-dashed border-outline/20 pb-4">
                <h3 className="text-2xl font-black tracking-tight">{month.name}</h3>
                <CalendarIcon className="w-6 h-6 text-primary" />
              </div>

              <div className="grid grid-cols-7 gap-3">
                {/* Day Labels */}
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                  <div key={i} className="text-center text-[10px] font-black opacity-40 uppercase">
                    {day}
                  </div>
                ))}

                {month.days.map((date, dIdx) => {
                  const dateStr = date.toISOString().split('T')[0];
                  const dayNum = date.getUTCDate();
                  const isToday = new Date().toISOString().split('T')[0] === dateStr;
                  const isCompleted = challenge.completedDates?.includes(dateStr);

                  return (
                    <div 
                      key={dIdx}
                      onClick={() => toggleDate(dateStr)}
                      className={cn(
                        "aspect-square scrapbook-border rounded-xl flex flex-col items-center justify-center relative transition-all cursor-pointer",
                        isToday 
                          ? "bg-primary text-white scale-110 z-10 scrapbook-shadow" 
                          : isCompleted 
                            ? "bg-green-100 border-green-500" 
                            : "bg-surface-container hover:bg-surface-container-high"
                      )}
                    >
                      <span className={cn("text-sm font-black", isCompleted && !isToday ? "text-green-700" : "")}>{dayNum}</span>
                      <AnimatePresence mode="wait">
                        {isCompleted ? (
                          <motion.div
                            key="check"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                          >
                            <Check className={cn("w-4 h-4 mt-0.5", isToday ? "text-white" : "text-green-600")} strokeWidth={4} />
                          </motion.div>
                        ) : (
                          <motion.div
                            key="circle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                          >
                            <Circle className="w-3 h-3 mt-0.5 opacity-20" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Stats Summary */}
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
    </div>
  );
}
