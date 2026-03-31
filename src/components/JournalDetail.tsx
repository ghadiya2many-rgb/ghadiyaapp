import React, { useState, useEffect } from 'react';
import { Sparkles, Lightbulb, Calendar, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { collection, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';

interface JournalDetailProps {
  category?: string;
}

export function JournalDetail({ category }: JournalDetailProps) {
  const { user } = useFirebase();
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  if (loading) {
    return (
      <div className="px-6 pt-8 space-y-10 pb-10">
        {[1, 2, 3].map(i => (
          <div key={i} className="animate-pulse bg-surface-container scrapbook-border rounded-2xl h-40 w-full"></div>
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="px-6 pt-20 flex flex-col items-center justify-center text-center space-y-6">
        <div className="w-24 h-24 bg-secondary-container scrapbook-border rounded-full flex items-center justify-center scrapbook-shadow">
          <BookOpen className="w-12 h-12 text-on-secondary-container" />
        </div>
        <h2 className="text-3xl font-black tracking-tighter">No entries yet</h2>
        <p className="text-outline font-medium max-w-xs">Start your journey by adding your first thought to this collection.</p>
      </div>
    );
  }

  return (
    <div className="px-6 pt-8 space-y-12 pb-20">
      {entries.map((entry, index) => (
        <motion.section 
          key={entry.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="relative"
        >
          {/* Decorative Washi Tape for every other entry */}
          {index % 2 === 0 && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 washi-tape bg-primary-container z-10"></div>
          )}
          
          <div className="bg-surface-container-lowest scrapbook-border rounded-2xl p-6 relative z-0 scrapbook-shadow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">
                  {new Date(entry.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
                <h2 className="font-headline font-extrabold text-2xl text-on-surface leading-tight">
                  {entry.title || "Untitled Entry"}
                </h2>
              </div>
              <div className="p-2 bg-surface-container scrapbook-border rounded-lg">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
            </div>

            <div className="bg-surface-container/30 scrapbook-border rounded-xl p-6 min-h-[100px]">
              <p className="text-on-surface font-medium leading-relaxed whitespace-pre-wrap">
                {entry.content}
              </p>
            </div>

            {/* Decorative Element */}
            <div className="mt-6 flex items-center gap-3">
              <div className="h-[1px] flex-grow bg-inverse-surface opacity-10"></div>
              <span className="text-[10px] font-black text-outline uppercase tracking-widest">End of Entry</span>
              <div className="h-[1px] flex-grow bg-inverse-surface opacity-10"></div>
            </div>
          </div>
        </motion.section>
      ))}
    </div>
  );
}
