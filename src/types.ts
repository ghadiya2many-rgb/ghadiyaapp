export type ChallengeType = 'daily' | 'weekly' | 'monthly';

export interface Challenge {
  id: string;
  userId: string;
  name: string;
  type: ChallengeType;
  startDate: string;
  endDate: string;
  createdAt: any;
  completedDates?: string[];
  notes?: Record<string, string>;
}
