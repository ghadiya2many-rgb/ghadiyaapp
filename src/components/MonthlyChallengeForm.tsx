import React, { useState } from 'react';
import { ArrowLeft, Calendar, Target, Send } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface MonthlyChallengeFormProps {
  onBack: () => void;
  onSubmit: (data: any) => void;
}

export function MonthlyChallengeForm({ onBack, onSubmit }: MonthlyChallengeFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: ''
  });

  const [dateParts, setDateParts] = useState({
    day: '',
    month: '',
    year: new Date().getUTCFullYear().toString()
  });

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June', 
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const updateDates = (day: string, month: string, year: string) => {
    if (!day || !month || !year) return;

    const monthIndex = months.indexOf(month);
    const startDateObj = new Date(Date.UTC(parseInt(year), monthIndex, parseInt(day)));
    
    const start = startDateObj.toISOString().split('T')[0];
    
    // Get days in the month of the start date
    const daysInMonth = new Date(parseInt(year), monthIndex + 1, 0).getUTCDate();
    
    // Calculate end date (start date + daysInMonth - 1)
    const endDateObj = new Date(startDateObj);
    endDateObj.setUTCDate(startDateObj.getUTCDate() + daysInMonth - 1);
    
    const end = endDateObj.toISOString().split('T')[0];
    
    setFormData(prev => ({ 
      ...prev, 
      startDate: start,
      endDate: end
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const years = Array.from({ length: 5 }, (_, i) => (new Date().getUTCFullYear() + i).toString());
  const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString());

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
        <h2 className="text-3xl font-black text-on-surface tracking-tighter">New Monthly Challenge</h2>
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
                placeholder="e.g. 30 Days of Sketching"
                className="w-full p-4 bg-surface-container scrapbook-border rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            {/* Start Date Dropdowns */}
            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-widest text-outline">2. Starting Date (Day, Month, Year)</label>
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
          Monthly challenges are about <span className="font-black">consistency</span>. Pick a goal that excites you but is realistic for 30 days!
        </p>
      </div>
    </div>
  );
}
