import React, { useState } from 'react';
import { ArrowLeft, Send, BookOpen } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { collection, addDoc, Timestamp, doc, updateDoc } from 'firebase/firestore';
import { useFirebase } from '../contexts/FirebaseContext';

interface JournalFormProps {
  onBack: () => void;
  onSubmit: () => void;
  initialCategory?: string;
  entry?: any;
}

export function JournalForm({ onBack, onSubmit, initialCategory, entry }: JournalFormProps) {
  const { user } = useFirebase();
  const [formData, setFormData] = useState({
    title: entry?.title || '',
    content: entry?.content || '',
    category: entry?.category || initialCategory || 'Daily Thoughts'
  });

  const categories = ['Daily Thoughts', 'Reflections', 'Creative Ideas'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      if (entry) {
        const entryRef = doc(db, 'users', user.uid, 'journals', entry.id);
        await updateDoc(entryRef, {
          category: formData.category,
          title: formData.title,
          content: formData.content,
        });
      } else {
        const journalsRef = collection(db, 'users', user.uid, 'journals');
        await addDoc(journalsRef, {
          id: Date.now().toString(),
          userId: user.uid,
          category: formData.category,
          title: formData.title,
          content: formData.content,
          date: new Date().toISOString(),
          createdAt: Timestamp.now(),
        });
      }
      onSubmit();
    } catch (error) {
      const path = entry ? `users/${user.uid}/journals/${entry.id}` : `users/${user.uid}/journals`;
      handleFirestoreError(error, entry ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  return (
    <div className="px-6 pt-8 pb-20 space-y-8">
      <div className="flex items-center gap-4 mb-4">
        <button 
          onClick={onBack}
          className="p-2 scrapbook-border rounded-xl bg-surface-container-lowest active:translate-x-[2px] active:translate-y-[2px] transition-all"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-3xl font-black text-on-surface tracking-tighter">{entry ? 'Edit Entry' : 'New Entry'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="relative pt-2 pr-2">
          <div className="absolute inset-0 bg-inverse-surface rounded-2xl translate-x-1 translate-y-1"></div>
          <div className="relative bg-surface-container-lowest scrapbook-border rounded-2xl p-6 space-y-6">
            
            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-widest text-outline">Category</label>
              <select 
                className="w-full p-4 bg-surface-container scrapbook-border rounded-xl font-bold focus:outline-none appearance-none"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-widest text-outline">Title (Optional)</label>
              <input 
                type="text" 
                placeholder="Give it a name..."
                className="w-full p-4 bg-surface-container scrapbook-border rounded-xl font-bold focus:outline-none"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-widest text-outline">Your Thoughts</label>
              <textarea 
                required
                rows={8}
                placeholder="Start writing..."
                className="w-full p-4 bg-surface-container scrapbook-border rounded-xl font-bold focus:outline-none resize-none"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-primary text-white scrapbook-border rounded-xl p-5 font-black text-lg flex items-center justify-center gap-3 scrapbook-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
            >
              <Send className="w-6 h-6" />
              SAVE ENTRY
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
