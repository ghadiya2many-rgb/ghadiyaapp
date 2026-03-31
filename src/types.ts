export interface MonthlyChallenge {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  completedDates?: string[];
}
