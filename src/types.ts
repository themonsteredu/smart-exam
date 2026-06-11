export interface Problem {
  problemNumber: number;
  questionText: string;
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export interface AnalysisResult {
  id: string;
  createdAt: string;
  imageUrl: string; // Base64 data url or fallback label
  fileName?: string;
  score: number;
  totalProblems: number;
  correctCount: number;
  overallSummary: string;
  strengths: string[];
  weaknesses: string[];
  recommendation: string;
  problems: Problem[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
