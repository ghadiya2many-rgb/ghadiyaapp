import React, { useState, useEffect } from 'react';
import { Sparkles, Lightbulb, Calendar, BookOpen, ArrowLeft, Trash2, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { collection, onSnapshot, query, where, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';

interface JournalDetailProps {
  category?: string;
  onBack: () => void;
  onEntryClick: (entry: any) => void;
}

export function JournalDetail({ category, onBack, onEntryClick }: JournalDetailProps) {
  const { user } = useFirebase();
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !category) return;

    const journalsRef = collection(db, 'users', user.uid, 'journals');
    const q = query(
      journalsRef, 
      where('category', '==', category),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEntries(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/journals`);
    });

    return () => unsubscribe();
  }, [user, category]);

  const handleDelete = async (entryId: string) => {
    if (!user) return;

    try {
      const entryRef = doc(db, 'users', user.uid, 'journals', entryId);
      await deleteDoc(entryRef);
      setEntryToDelete(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/journals/${entryId}`);
    }
  };

  if (loading) {
    return (
      <div className="px-6 pt-8 space-y-10 pb-10">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-10 h-10 bg-surface-container scrapbook-border rounded-xl animate-pulse"></div>
          <div className="h-8 w-40 bg-surface-container scrapbook-border rounded-xl animate-pulse"></div>
        </div>
        {[1, 2, 3].map(i => (
          <div key={i} className="animate-pulse bg-surface-container scrapbook-border rounded-2xl h-16 w-full"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="px-6 pt-8 space-y-8 pb-20">
      <div className="flex items-center gap-4 mb-4">
        <button 
          onClick={onBack}
          className="p-2 scrapbook-border rounded-xl bg-surface-container-lowest active:translate-x-[2px] active:translate-y-[2px] transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-3xl font-black text-on-surface tracking-tighter">{category}</h2>
      </div>

      {entries.length === 0 ? (
        <div className="pt-20 flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-24 h-24 bg-secondary-container scrapbook-border rounded-full flex items-center justify-center scrapbook-shadow">
            <BookOpen className="w-12 h-12 text-on-secondary-container" />
          </div>
          <h2 className="text-3xl font-black tracking-tighter">No entries yet</h2>
          <p className="text-outline font-medium max-w-xs">Start your journey by adding your first thought to this collection.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry, index) => (
            <motion.div 
              key={entry.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="relative pt-1 pr-1 group"
            >
              <div className="absolute inset-0 bg-inverse-surface rounded-2xl translate-x-1 translate-y-1"></div>
              <div 
                onClick={() => onEntryClick(entry)}
                className="relative bg-surface-container-lowest scrapbook-border rounded-2xl p-5 flex items-center justify-between cursor-pointer active:translate-x-[1px] active:translate-y-[1px] transition-all"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 bg-primary-container text-on-primary-container scrapbook-border rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-black text-lg truncate leading-tight">{entry.title || "Untitled Entry"}</h3>
                    <p className="text-[10px] font-bold text-outline uppercase tracking-widest">
                      {new Date(entry.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setEntryToDelete(entry.id);
                    }}
                    className="p-2 text-outline hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      {entryToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-inverse-surface/40 backdrop-blur-sm">
          <div className="relative w-full max-w-sm pt-2 pr-2">
            <div className="absolute inset-0 bg-inverse-surface rounded-3xl translate-x-1.5 translate-y-1.5"></div>
            <div className="relative bg-surface-container-lowest scrapbook-border rounded-3xl p-8 space-y-6">
              <div className="flex items-center gap-4 text-error">
                <div className="p-3 bg-error/10 rounded-2xl">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black tracking-tight">Delete Entry?</h3>
              </div>
              
              <p className="font-medium text-outline leading-relaxed">
                Are you sure you want to delete this entry? This action cannot be undone.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <button 
                  onClick={() => setEntryToDelete(null)}
                  className="p-4 scrapbook-border rounded-xl font-black text-sm hover:bg-surface-container transition-colors"
                >
                  CANCEL
                </button>
                <button 
                  onClick={() => handleDelete(entryToDelete)}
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
