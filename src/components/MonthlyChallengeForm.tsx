import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Target, Send } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { ChallengeType } from '../types';

interface MonthlyChallengeFormProps {
  type: ChallengeType;
  onBack: () => void;
  onSubmit: (data: any) => void;
}

export function MonthlyChallengeForm({ type, onBack, onSubmit }: MonthlyChallengeFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: ''
  });

  const [dateParts, setDateParts] = useState({
    day: new Date().getUTCDate().toString(),
    month: [
      'January', 'February', 'March', 'April', 'May', 'June', 
      'July', 'August', 'September', 'October', 'November', 'December'
    ][new Date().getUTCMonth()],
    year: new Date().getUTCFullYear().toString()
  });

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June', 
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  useEffect(() => {
    // Set default end date based on type
    const start = new Date(formData.startDate);
    let end = new Date(start);

    if (type === 'daily') {
      end = new Date(start);
    } else if (type === 'weekly') {
      end.setUTCDate(start.getUTCDate() + 6);
    } else if (type === 'monthly') {
      end.setUTCMonth(start.getUTCMonth() + 1);
      end.setUTCDate(end.getUTCDate() - 1);
    }

    setFormData(prev => ({ ...prev, endDate: end.toISOString().split('T')[0] }));
  }, [type, formData.startDate]);

  const updateDates = (day: string, month: string, year: string) => {
    if (!day || !month || !year) return;

    const monthIndex = months.indexOf(month);
    const startDateObj = new Date(Date.UTC(parseInt(year), monthIndex, parseInt(day)));
    const start = startDateObj.toISOString().split('T')[0];
    
    setFormData(prev => ({ ...prev, startDate: start }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const years = Array.from({ length: 5 }, (_, i) => (new Date().getUTCFullYear() + i).toString());
  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString());

  const typeLabels = {
    daily: "Today's Challenge",
    weekly: "Weekly Challenge",
    monthly: "Monthly Challenge"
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
        <h2 className="text-3xl font-black text-on-surface tracking-tighter">New {typeLabels[type]}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="relative pt-2 pr-2">
          <div className="absolute inset-0 bg-inverse-surface rounded-2xl translate-x-1 translate-y-1"></div>
          <div className="relative bg-surface-container-lowest scrapbook-border rounded-2xl p-8 space-y-6">
            
            {/* Challenge Name */}
            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-widest text-outline">1. Name of Challenge</label>
              <input 
                type="text" 
                required
                placeholder={type === 'daily' ? "e.g. Drink 2L water" : type === 'weekly' ? "e.g. Morning Yoga" : "e.g. 30 Days of Sketching"}
                className="w-full p-4 bg-surface-container scrapbook-border rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            {/* Start Date Dropdowns */}
            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-widest text-outline">2. Starting Date</label>
              <div className="grid grid-cols-3 gap-3">
                <select 
                  required
                  className="p-4 bg-surface-container scrapbook-border rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none"
                  value={dateParts.day}
                  onChange={(e) => {
                    const newDay = e.target.value;
                    setDateParts(prev => ({ ...prev, day: newDay }));
                    updateDates(newDay, dateParts.month, dateParts.year);
                  }}
                >
                  <option value="">Day</option>
                  {days.map(d => <option key={d} value={d}>{d}</option>)}
                </select>

                <select 
                  required
                  className="p-4 bg-surface-container scrapbook-border rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none"
                  value={dateParts.month}
                  onChange={(e) => {
                    const newMonth = e.target.value;
                    setDateParts(prev => ({ ...prev, month: newMonth }));
                    updateDates(dateParts.day, newMonth, dateParts.year);
                  }}
                >
                  <option value="">Month</option>
                  {months.map(m => <option key={m} value={m}>{m}</option>)}
                </select>

                <select 
                  required
                  className="p-4 bg-surface-container scrapbook-border rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none"
                  value={dateParts.year}
                  onChange={(e) => {
                    const newYear = e.target.value;
                    setDateParts(prev => ({ ...prev, year: newYear }));
                    updateDates(dateParts.day, dateParts.month, newYear);
                  }}
                >
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            {/* Date Range */}
            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-widest text-outline">3. Challenge Period</label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold opacity-50 uppercase">Start Date</span>
                  <input 
                    type="text" 
                    readOnly
                    className="w-full p-3 bg-surface-container/50 scrapbook-border rounded-xl font-bold text-sm text-outline cursor-not-allowed"
                    value={formData.startDate || 'YYYY-MM-DD'}
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold opacity-50 uppercase">End Date</span>
                  <input 
                    type="date" 
                    className="w-full p-3 bg-surface-container scrapbook-border rounded-xl font-bold text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button 
                type="submit"
                className="w-full bg-primary text-white scrapbook-border rounded-xl p-5 font-black text-lg flex items-center justify-center gap-3 scrapbook-shadow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
              >
                <Send className="w-6 h-6" />
                ENTER CHALLENGE
              </button>
            </div>

          </div>
        </div>
      </form>

      {/* Decorative Tip */}
      <div className="flex items-center gap-4 p-6 bg-secondary-container/30 scrapbook-border rounded-2xl border-dashed">
        <Target className="w-10 h-10 text-secondary shrink-0" />
        <p className="text-sm font-medium leading-tight">
          {type === 'daily' ? "Daily challenges are about small wins. Keep it simple!" : type === 'weekly' ? "Weekly challenges build momentum. Stay consistent!" : "Monthly challenges are about long-term growth. Pick a goal that excites you!"}
        </p>
      </div>
    </div>
  );
}
