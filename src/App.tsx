import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { JournalDetail } from './components/JournalDetail';
import { JournalEntryView } from './components/JournalEntryView';
import { ScrapbookHome } from './components/ScrapbookHome';
import { ChallengesView } from './components/ChallengesView';
import { JournalForm } from './components/JournalForm';
import { Plus, LogIn, Settings } from 'lucide-react';
import { FirebaseProvider, useFirebase } from './contexts/FirebaseContext';

function AppContent() {
  const { user, loading, login, logout } = useFirebase();
  const [activeTab, setActiveTab] = useState<'journals' | 'todo' | 'settings'>('journals');
  const [view, setView] = useState<'home' | 'detail' | 'challenges' | 'new-entry' | 'entry-view' | 'edit-entry'>('home');
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const [selectedEntry, setSelectedEntry] = useState<any | null>(null);

  // Reset to home view when user logs in
  useEffect(() => {
    if (user) {
      setActiveTab('journals');
      setView('home');
    }
  }, [user]);

  const handleTabChange = (tab: 'journals' | 'todo' | 'settings') => {
    setActiveTab(tab);
    if (tab === 'journals') {
      setView('home');
    }
  };

  const handleCardClick = (newView: 'detail' | 'challenges', category?: string) => {
    setView(newView);
    setSelectedCategory(category);
  };

  const handleEntryClick = (entry: any) => {
    setSelectedEntry(entry);
    setView('entry-view');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-16 h-16 bg-primary/20 rounded-full mb-4"></div>
          <div className="h-4 w-32 bg-primary/10 rounded"></div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface px-6 text-center">
        <div className="splash-logo mb-8">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        </div>
        <h1 className="text-4xl font-black mb-4 tracking-tighter">Bloom Journal</h1>
        <p className="text-outline font-medium mb-12 max-w-xs">Your digital scrapbook for daily growth and mindful challenges.</p>
        
        <button 
          onClick={login}
          className="w-full max-w-xs bg-primary text-white scrapbook-border rounded-2xl p-5 font-black text-lg flex items-center justify-center gap-3 scrapbook-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
        >
          <LogIn className="w-6 h-6" />
          CONTINUE WITH GOOGLE
        </button>
      </div>
    );
  }

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={handleTabChange}
      title={
        view === 'detail' ? (selectedCategory || "Journal") : 
        view === 'challenges' ? "Challenges" : 
        view === 'new-entry' ? "New Entry" : 
        view === 'entry-view' ? "Reflection" :
        view === 'edit-entry' ? "Edit Entry" :
        "Bloom Journal"
      }
    >
      {activeTab === 'journals' && (
        <>
          {view === 'home' && (
            <ScrapbookHome onCardClick={handleCardClick} />
          )}
          
          {view === 'detail' && (
            <JournalDetail 
              category={selectedCategory} 
              onBack={() => setView('home')} 
              onEntryClick={handleEntryClick}
            />
          )}

          {view === 'challenges' && (
            <ChallengesView onBack={() => setView('home')} />
          )}

          {view === 'new-entry' && (
            <JournalForm 
              onBack={() => setView('detail')} 
              onSubmit={() => setView('detail')} 
              initialCategory={selectedCategory}
            />
          )}

          {view === 'entry-view' && (
            <JournalEntryView 
              entry={selectedEntry} 
              onBack={() => setView('detail')} 
              onEdit={() => setView('edit-entry')}
            />
          )}

          {view === 'edit-entry' && (
            <JournalForm 
              entry={selectedEntry}
              onBack={() => setView('entry-view')} 
              onSubmit={() => setView('entry-view')} 
            />
          )}
          
          {/* FAB */}
          {view === 'detail' && (selectedCategory === 'Daily Thoughts' || selectedCategory === 'Creative Ideas') && (
            <button 
              onClick={() => setView('new-entry')}
              className="fixed right-6 bottom-28 w-16 h-16 bg-primary text-white scrapbook-border rounded-full flex items-center justify-center scrapbook-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all z-40"
            >
              <Plus className="w-8 h-8 stroke-[3]" />
            </button>
          )}
        </>
      )}

      {activeTab === 'todo' && (
        <div className="flex flex-col items-center justify-center h-[60vh] px-10 text-center">
          <div className="bg-secondary-container scrapbook-border p-8 rounded-2xl scrapbook-shadow">
            <h2 className="text-2xl font-black mb-2">To-Do List</h2>
            <p className="font-medium opacity-70">Your tasks will appear here. Start by adding a new one!</p>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="px-6 pt-8 pb-20 space-y-8">
          <h2 className="text-4xl font-black tracking-tighter">Settings</h2>
          
          <div className="relative pt-2 pr-2">
            <div className="absolute inset-0 bg-inverse-surface rounded-2xl translate-x-1 translate-y-1"></div>
            <div className="relative bg-surface-container-lowest scrapbook-border rounded-2xl p-6 flex items-center gap-4 overflow-hidden">
              <img 
                src={user.photoURL || `https://picsum.photos/seed/${user.uid}/100/100`} 
                alt={user.displayName || 'User'} 
                className="w-16 h-16 rounded-full scrapbook-border flex-shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-black text-xl truncate">{user.displayName}</h3>
                <p className="text-sm font-medium text-outline truncate">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <button 
              onClick={() => {}} 
              className="w-full p-5 bg-surface-container scrapbook-border rounded-2xl font-bold flex items-center justify-between active:translate-x-[1px] active:translate-y-[1px] transition-all"
            >
              <span>App Preferences</span>
              <div className="w-8 h-8 bg-surface-container-lowest scrapbook-border rounded-lg flex items-center justify-center">
                <Settings className="w-4 h-4" />
              </div>
            </button>

            <button 
              onClick={logout}
              className="w-full p-5 bg-tertiary-container text-on-tertiary-container scrapbook-border rounded-2xl font-black flex items-center justify-center gap-3 scrapbook-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
            >
              LOG OUT
            </button>
          </div>

          <div className="p-6 bg-secondary-container/20 scrapbook-border rounded-2xl border-dashed text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-outline mb-2">Bloom Journal v1.0</p>
            <p className="text-sm font-medium">Thank you for being part of our community. Keep blooming!</p>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <AppContent />
    </FirebaseProvider>
  );
}
