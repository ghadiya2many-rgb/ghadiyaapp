import React, { useState } from 'react';
import { ArrowLeft, Save, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Challenge } from '../types';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';
import { motion, AnimatePresence } from 'motion/react';

interface DailyNoteViewProps {
  challenge: Challenge;
  dateStr: string;
  onBack: () => void;
}

export function DailyNoteView({ challenge, dateStr, onBack }: DailyNoteViewProps) {
  const { user } = useFirebase();
  const [note, setNote] = useState(challenge.notes?.[dateStr] || '');
  const [isSaving, setIsSaving] = useState(false);
  const [showCongrats, setShowCongrats] = useState(false);
  const [isFullCompletion, setIsFullCompletion] = useState(false);
  const isCompleted = challenge.completedDates?.includes(dateStr);

  const date = new Date(dateStr);
  const formattedDate = date.toLocaleDateString('default', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric',
    year: 'numeric'
  });

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const challengeRef = doc(db, 'users', user.uid, 'challenges', challenge.id);
      await updateDoc(challengeRef, {
        [`notes.${dateStr}`]: note
      });
      onBack();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/challenges/${challenge.id}`);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleCompletion = async () => {
    if (!user) return;
    const willBeCompleted = !isCompleted;
    try {
      const challengeRef = doc(db, 'users', user.uid, 'challenges', challenge.id);
      await updateDoc(challengeRef, {
        completedDates: willBeCompleted ? arrayUnion(dateStr) : arrayRemove(dateStr)
      });
      
      if (willBeCompleted) {
        // Check if this was the last day to complete
        const start = new Date(challenge.startDate);
        const end = new Date(challenge.endDate);
        const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        const currentlyCompleted = challenge.completedDates?.length || 0;
        
        if (currentlyCompleted + 1 === totalDays) {
          setIsFullCompletion(true);
        } else {
          setIsFullCompletion(false);
        }
        
        setShowCongrats(true);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/challenges/${challenge.id}`);
    }
  };

  return (
    <div className="px-6 pt-8 pb-20 space-y-8 min-h-screen bg-surface-container-lowest">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <button 
          onClick={onBack}
          className="p-2 scrapbook-border rounded-xl bg-white active:translate-x-[2px] active:translate-y-[2px] transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h2 className="text-2xl font-black text-on-surface tracking-tighter leading-none">Daily Note</h2>
          <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mt-1">{formattedDate}</p>
        </div>
      </div>

      {/* Completion Toggle */}
      <div 
        onClick={toggleCompletion}
        className={cn(
          "relative pt-1 pr-1 cursor-pointer transition-all active:scale-[0.98]",
        )}
      >
        <div className="absolute inset-0 bg-inverse-surface rounded-2xl translate-x-1 translate-y-1"></div>
        <div className={cn(
          "relative scrapbook-border rounded-2xl p-6 flex items-center justify-between transition-colors",
          isCompleted ? "bg-green-50 border-green-500" : "bg-white"
        )}>
          <div className="flex items-center gap-4">
            <div className={cn(
              "p-3 rounded-xl scrapbook-border transition-colors",
              isCompleted ? "bg-green-100 text-green-700 border-green-300" : "bg-surface-container text-outline/40"
            )}>
              {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
            </div>
            <div>
              <h3 className="font-black text-lg">Challenge Status</h3>
              <p className="text-xs font-medium opacity-70">
                {isCompleted ? "Completed for today!" : "Not marked as done yet"}
              </p>
            </div>
          </div>
          <motion.div
            animate={{ scale: isCompleted ? [1, 1.2, 1] : 1 }}
            className={cn(
              "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider scrapbook-border",
              isCompleted ? "bg-green-500 text-white border-green-600" : "bg-surface-container text-outline/40"
            )}
          >
            {isCompleted ? "DONE" : "PENDING"}
          </motion.div>
        </div>
      </div>

      {/* Note Input */}
      <div className="relative pt-2 pr-2">
        <div className="absolute inset-0 bg-inverse-surface rounded-3xl translate-x-1.5 translate-y-1.5"></div>
        <div className="relative bg-white scrapbook-border rounded-3xl p-8 space-y-4">
          <label className="block text-xs font-black uppercase tracking-[0.2em] text-outline/60">Your Reflection</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="How did the challenge go today? Any thoughts or memories?"
            className="w-full min-h-[300px] bg-transparent font-medium leading-relaxed focus:outline-none resize-none text-lg"
          />
        </div>
      </div>

      {/* Save Button */}
      <button 
        onClick={handleSave}
        disabled={isSaving}
        className="w-full bg-primary text-white scrapbook-border rounded-2xl p-5 font-black text-xl flex items-center justify-center gap-3 scrapbook-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all disabled:opacity-50"
      >
        <Save className="w-6 h-6" />
        {isSaving ? "SAVING..." : "SAVE NOTE"}
      </button>

      {/* Congratulations Modal */}
      <AnimatePresence>
        {showCongrats && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-inverse-surface/60 backdrop-blur-md"
          >
            {/* Confetti particles */}
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  x: 0, 
                  y: 0, 
                  scale: 0,
                  rotate: 0 
                }}
                animate={{ 
                  x: (Math.random() - 0.5) * 400, 
                  y: (Math.random() - 0.5) * 400, 
                  scale: [0, 1, 0.5],
                  rotate: Math.random() * 360 
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity,
                  repeatType: "loop",
                  delay: Math.random() * 0.5
                }}
                className={cn(
                  "absolute w-3 h-3 rounded-sm pointer-events-none",
                  ["bg-primary", "bg-secondary", "bg-tertiary", "bg-yellow-400"][i % 4]
                )}
              />
            ))}

            <motion.div 
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 20 }}
              className="relative w-full max-w-xs pt-2 pr-2"
            >
              <div className="absolute inset-0 bg-inverse-surface rounded-3xl translate-x-1.5 translate-y-1.5"></div>
              <div className="relative bg-surface-container-lowest scrapbook-border rounded-3xl p-8 text-center space-y-6">
                <motion.div 
                  animate={{ 
                    rotate: [0, -10, 10, -10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-7xl"
                >
                  🥳
                </motion.div>
                <div className="space-y-2">
                  <h2 className="text-3xl font-black tracking-tighter text-primary">
                    {isFullCompletion ? "CHALLENGE COMPLETE!" : "Congratulations!"}
                  </h2>
                  <p className="font-bold text-outline">
                    {isFullCompletion 
                      ? "You've finished the entire challenge! You're amazing!" 
                      : "Good job, keep going!"}
                  </p>
                </div>
                <button 
                  onClick={() => setShowCongrats(false)}
                  className="w-full bg-primary text-white scrapbook-border rounded-xl p-4 font-black text-sm scrapbook-shadow active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                >
                  {isFullCompletion ? "I DID IT!" : "AWESOME!"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
