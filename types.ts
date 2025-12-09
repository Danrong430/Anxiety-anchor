export enum WorryStatus {
  ACTIVE = 'ACTIVE',
  RESOLVED = 'RESOLVED'
}

export interface Worry {
  id: string;
  title: string;
  description: string;
  intensity: number; // 1-10 scale
  dateCreated: string; // ISO String
  status: WorryStatus;
  resolutionOutcome?: string; // What actually happened (e.g., "Doctor said it was fine")
  dateResolved?: string; // ISO String
  icon?: string; // Emoji representation of the worry
}

export interface AiInsight {
  summary: string;
  encouragement: string;
  statistics: string;
}