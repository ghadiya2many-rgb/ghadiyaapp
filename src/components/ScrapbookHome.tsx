import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';

interface ScrapbookCardProps {
  title: string;
  entries: string;
  updated: string;
  color: 'primary' | 'secondary' | 'tertiary' | 'surface';
  iconPosition?: 'top-right' | 'bottom-left' | 'top-left';
  onClick?: () => void;
}

function ScrapbookCard({ title, entries, updated, color, onClick }: ScrapbookCardProps) {
  const colorClasses = {
    primary: "bg-primary-container text-on-primary-container",
    secondary: "bg-secondary-container text-on-secondary-container",
    tertiary: "bg-tertiary-container text-on-tertiary-container",
    surface: "bg-surface-container-lowest text-on-surface",
  };

  const accentColors = {
    primary: "bg-secondary-container",
    secondary: "bg-primary-container",
    tertiary: "bg-secondary-container",
    surface: "bg-tertiary-container",
  };

  return (
    <div 
      onClick={onClick}
      className="group relative pt-4 pr-4 transition-all active:scale-[0.98] cursor-pointer"
    >
      <div className="absolute inset-0 bg-inverse-surface rounded-2xl translate-x-1.5 translate-y-1.5"></div>
      <div className={cn(
        "relative scrapbook-border rounded-2xl p-6 min-h-[200px] flex flex-col justify-between overflow-hidden",
        colorClasses[color]
      )}>
        <div className={cn("w-12 h-2 mx-auto mb-4 border-x border-inverse-surface opacity-40 rounded-full", accentColors[color])}></div>
        
        <div>
          <h3 className="text-2xl font-black mb-1">{title}</h3>
          <p className="text-xs font-bold opacity-70 uppercase tracking-wider">{entries} • {updated}</p>
        </div>
        
        <div className="flex justify-between items-end">
          {color === 'surface' ? (
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full border-2 border-inverse-surface bg-primary-container"></div>
              <div className="w-8 h-8 rounded-full border-2 border-inverse-surface bg-secondary-container"></div>
            </div>
          ) : <div></div>}
          <ArrowRight className="w-8 h-8 group-hover:translate-x-2 transition-transform" />
        </div>
      </div>
    </div>
  );
}

interface ScrapbookHomeProps {
  onCardClick: (view: 'detail' | 'challenges', category?: string) => void;
}

export function ScrapbookHome({ onCardClick }: ScrapbookHomeProps) {
  const { user } = useFirebase();
  const [counts, setCounts] = useState<Record<string, number>>({
    'Daily Thoughts': 0,
    'Reflections': 0,
    'Creative Ideas': 0,
    'Challenges': 0
  });

  useEffect(() => {
    if (!user) return;

    const journalsRef = collection(db, 'users', user.uid, 'journals');
    const challengesRef = collection(db, 'users', user.uid, 'challenges');

    const unsubJournals = onSnapshot(journalsRef, (snapshot) => {
      const newCounts = { ...counts };
      snapshot.docs.forEach(doc => {
        const cat = doc.data().category;
        if (cat in newCounts) {
          newCounts[cat] = (newCounts[cat] || 0) + 1;
        }
      });
      setCounts(prev => ({ ...prev, ...newCounts }));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/journals`);
    });

    const unsubChallenges = onSnapshot(challengesRef, (snapshot) => {
      setCounts(prev => ({ ...prev, 'Challenges': snapshot.size }));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/challenges`);
    });

    return () => {
      unsubJournals();
      unsubChallenges();
    };
  }, [user]);

  return (
    <div className="px-6 pt-10 pb-20">
      {/* Hero Section */}
      <div className="mb-12 relative">
        <div className="inline-block bg-secondary-container px-4 py-1 border-2 border-inverse-surface rounded-sm mb-4 transform -rotate-1">
          <span className="text-[10px] font-black text-on-secondary-container uppercase tracking-[0.2em]">The Collection</span>
        </div>
        <h2 className="text-5xl font-black text-on-surface leading-[0.9] tracking-tighter">
          Your Digital <br/>Scrapbook
        </h2>
      </div>

      {/* Grid of Journal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <ScrapbookCard 
          title="Daily Thoughts" 
          entries={`${counts['Daily Thoughts']} Entries`} 
          updated="Updated in real-time" 
          color="primary" 
          onClick={() => onCardClick('detail', 'Daily Thoughts')}
        />
        <ScrapbookCard 
          title="Reflections" 
          entries={`${counts['Reflections']} Entries`} 
          updated="Weekly check-in" 
          color="secondary" 
          onClick={() => onCardClick('detail', 'Reflections')}
        />
        <ScrapbookCard 
          title="Creative Ideas" 
          entries={`${counts['Creative Ideas']} Entries`} 
          updated="Sketches & Notes" 
          color="tertiary" 
          onClick={() => onCardClick('detail', 'Creative Ideas')}
        />
        <ScrapbookCard 
          title="Challenges" 
          entries={`${counts['Challenges']} active`} 
          updated="Streak: 15 days" 
          color="surface" 
          onClick={() => onCardClick('challenges')}
        />
      </div>

      {/* Featured Memory Section */}
      <section className="mt-20">
        <div className="flex items-center gap-4 mb-8">
          <h4 className="font-black text-xl uppercase tracking-widest">Memory of the Week</h4>
          <div className="h-[2px] flex-grow bg-inverse-surface opacity-10"></div>
        </div>
        
        <div className="relative p-1 bg-surface-container-lowest scrapbook-border rounded-2xl overflow-hidden">
          <div 
            className="h-72 w-full bg-cover bg-center rounded-xl" 
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=1000')" }}
          ></div>
          <div className="p-8">
            <p className="font-black text-primary text-sm uppercase tracking-widest mb-3">September 18, 2023</p>
            <p className="text-on-surface italic text-lg leading-relaxed font-medium">
              "The way the light hit the kitchen table this morning felt like a quiet promise. I finally finished that sketch I've been working on for weeks..."
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
