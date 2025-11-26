export enum AgentType {
  USER = 'USER',
  PEER = 'PEER',
  AI_TUTOR = 'AI_TUTOR',
  SYSTEM = 'SYSTEM'
}

export interface Message {
  id: string;
  sender: string;
  type: AgentType;
  content: string;
  timestamp: number;
  isThinking?: boolean;
}

export interface StudyMetrics {
  confusionLevel: number; // 0-100
  engagementScore: number; // 0-100
  sentiment: 'positive' | 'neutral' | 'negative';
  topics: string[];
  activeParticipants: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
}

export enum AppView {
  SESSION = 'SESSION',
  DASHBOARD = 'DASHBOARD'
}