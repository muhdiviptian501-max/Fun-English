export interface GameActivityEntry {
  completed: boolean;
  score: number;
  stars: number;
}

export interface StudentActivityRecord {
  id: string;
  studentName: string;
  studentClass: string;
  completedPages: number[];
  games: Record<number, GameActivityEntry>;
  gamesCompleted: number;
  totalGameStars: number;
  finalQuizScore: number | null;
  finalQuizCorrect: number | null;
  finalQuizTotal: number;
  awardTier: string | null;
  topicSummary?: string;
  reflectionsCount: number;
  pastStory: string;
  completedAt: string | null;
  updatedAt: string;
  updatedAtIso: string;
}

export interface AdminStatusResponse {
  mode: 'server' | 'local';
  configured: boolean;
  usesEnvPasscode: boolean;
  adminEmail: string;
}
