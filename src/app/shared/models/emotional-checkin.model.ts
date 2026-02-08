export interface ChatMessage {
  role: 'bot' | 'user';
  message: string;
  timestamp: string;
}

export interface AIAnalysis {
  summary: string;
  risk_level: 'low' | 'medium' | 'high';
  main_emotion: string;
  key_topics: string[];
  urgency_indicators: string[];
  recommended_approach: string;
}

export interface EmotionalCheckin {
  id: number;
  user_id: number;
  chat_history: ChatMessage[];
  conversation_summary?: string;
  risk_level: 'low' | 'medium' | 'high' | null;
  main_emotion?: string;
  key_topics?: string[];
  ai_analysis?: AIAnalysis;
  ai_provider?: string;
  ai_model?: string;
  analysis_status: 'pending' | 'processing' | 'completed' | 'failed';
  analysis_error?: string;
  notified_at?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  user?: {
    id: number;
    name: string;
    email: string;
    surname?: string;
  };
}

export interface CreateEmotionalCheckinRequest {
  chat_history: ChatMessage[];
}

export interface EmotionalCheckinResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    status: string;
    created_at: string;
  };
}

export interface PaginatedEmotionalCheckins {
  success: boolean;
  data: {
    current_page: number;
    data: EmotionalCheckin[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
  };
}

export interface EmotionalCheckinFilters {
  risk_level?: 'low' | 'medium' | 'high';
  analysis_status?: 'pending' | 'processing' | 'completed' | 'failed';
  user_id?: number;
  date_from?: string;
  date_to?: string;
  search?: string;
  per_page?: number;
  page?: number;
}

export interface DashboardStats {
  success: boolean;
  data: {
    total_checkins: number;
    by_risk_level: {
      low: number;
      medium: number;
      high: number;
    };
    by_status: {
      pending: number;
      processing: number;
      completed: number;
      failed: number;
    };
    recent_high_risk: EmotionalCheckin[];
    last_7_days: {
      date: string;
      count: number;
    }[];
  };
}
