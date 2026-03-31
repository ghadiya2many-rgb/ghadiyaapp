import React, { useState, useEffect } from 'react';
import { Target, Trophy, Calendar, ArrowLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { MonthlyChallengeForm } from './MonthlyChallengeForm';
import { MonthlyChallengesList } from './MonthlyChallengesList';
import { ChallengeDetailView } from './ChallengeDetailView';
import { Challenge, ChallengeType } from '../types';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { collection, onSnapshot, addDoc, Timestamp, query, orderBy, deleteDoc, doc, setDoc, where } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';

interface ChallengesViewProps {
  onBack: () => void;
}

export function ChallengesView({ onBack }: ChallengesViewProps) {
  const { user } = useFirebase();
  const [activeSubView, setActiveSubView] = useState<'list' | 'form' | 'challenges-list' | 'detail'>('list');
  const [activeType, setActiveType] = useState<ChallengeType>('monthly');
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);

  const selectedChallenge = challenges.find(c => c.id === selectedChallengeId);

  // Load challenges from Firestore on mount
  useEffect(() => {
    if (!user) return;

    const challengesRef = collection(db, 'users', user.uid, 'challenges');
    const q = query(
      challengesRef, 
      where('type', '==', activeType),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedChallenges = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          id: doc.id,
        };
      }) as Challenge[];
      setChallenges(loadedChallenges);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/challenges`);
    });

    return () => unsubscribe();
  }, [user, activeType]);

  const saveChallenge = async (data: any) => {
    if (!user) return;

    try {
      const challengeId = Date.now().toString();
      const challengeRef = doc(db, 'users', user.uid, 'challenges', challengeId);
      
      await setDoc(challengeRef, {
        id: challengeId,
        userId: user.uid,
        name: data.name,
        type: activeType,
        startDate: data.startDate,
        endDate: data.endDate,
        createdAt: Timestamp.now(),
        completedDates: [],
      });
      setActiveSubView('challenges-list');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/challenges`);
    }
  };

  const deleteChallenge = async (challengeId: string) => {
    if (!user) return;

    try {
      const challengeRef = doc(db, 'users', user.uid, 'challenges', challengeId);
      await deleteDoc(challengeRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/challenges/${challengeId}`);
    }
  };

  const handleOptionClick = (type: ChallengeType) => {
    setActiveType(type);
    setActiveSubView('challenges-list');
  };

  if (activeSubView === 'form') {
    return (
      <MonthlyChallengeForm 
        type={activeType}
        onBack={() => setActiveSubView('challenges-list')} 
        onSubmit={saveChallenge} 
      />
    );
  }

  if (activeSubView === 'challenges-list') {
    return (
      <MonthlyChallengesList 
        type={activeType}
        challenges={challenges}
        onBack={() => setActiveSubView('list')}
        onAddNew={() => setActiveSubView('form')}
        onChallengeClick={(challenge) => {
          setSelectedChallengeId(challenge.id);
          setActiveSubView('detail');
        }}
        onDelete={deleteChallenge}
      />
    );
  }

  if (activeSubView === 'detail' && selectedChallenge) {
    return (
      <ChallengeDetailView 
        challenge={selectedChallenge}
        onBack={() => {
          setActiveSubView('challenges-list');
          setSelectedChallengeId(null);
        }}
      />
    );
  }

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
        <h2 className="text-3xl font-black text-on-surface tracking-tighter">Challenges</h2>
      </div>

      {/* Options Grid */}
      <div className="space-y-6">
        <ChallengeOption 
          title="Today's Challenges" 
          description="Small wins for a better day"
          icon={<Target className="w-8 h-8" />} 
          color="primary" 
          count={activeType === 'daily' ? `${challenges.length} active` : "Daily goals"}
          onClick={() => handleOptionClick('daily')}
        />
        <ChallengeOption 
          title="Weekly Challenges" 
          description="Building consistent habits"
          icon={<Trophy className="w-8 h-8" />} 
          color="secondary" 
          count={activeType === 'weekly' ? `${challenges.length} active` : "Weekly goals"}
          onClick={() => handleOptionClick('weekly')}
        />
        <ChallengeOption 
          title="Monthly Challenges" 
          description="Long-term growth & exploration"
          icon={<Calendar className="w-8 h-8" />} 
          color="tertiary" 
          count={activeType === 'monthly' ? `${challenges.length} active` : "Monthly goals"}
          onClick={() => handleOptionClick('monthly')}
        />
      </div>

      {/* Decorative Quote */}
      <div className="bg-surface-container-lowest scrapbook-border p-8 rounded-2xl scrapbook-shadow italic text-center font-medium opacity-80">
        "The only way to grow is to challenge yourself every single day."
      </div>
    </div>
  );
}

interface ChallengeOptionProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: 'primary' | 'secondary' | 'tertiary';
  count: string;
  onClick?: () => void;
}

function ChallengeOption({ title, description, icon, color, count, onClick }: ChallengeOptionProps) {
  const colorClasses = {
    primary: "bg-primary-container text-on-primary-container",
    secondary: "bg-secondary-container text-on-secondary-container",
    tertiary: "bg-tertiary-container text-on-tertiary-container",
  };

  return (
    <div 
      onClick={onClick}
      className="group relative pt-2 pr-2 transition-all active:scale-[0.98] cursor-pointer"
    >
      <div className="absolute inset-0 bg-inverse-surface rounded-2xl translate-x-1 translate-y-1"></div>
      <div className={cn(
        "relative scrapbook-border rounded-2xl p-6 flex items-center justify-between",
        colorClasses[color]
      )}>
        <div className="flex items-center gap-5">
          <div className="p-3 bg-surface-container-lowest scrapbook-border rounded-xl">
            {icon}
          </div>
          <div>
            <h3 className="text-xl font-black">{title}</h3>
            <p className="text-xs font-bold opacity-70 uppercase tracking-wider mb-1">{count}</p>
            <p className="text-sm font-medium opacity-80">{description}</p>
          </div>
        </div>
        <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
      </div>
    </div>
  );
}
