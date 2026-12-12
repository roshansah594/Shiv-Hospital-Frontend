import { apiClient } from './client';

const GUEST_TOKEN_STORAGE_KEY = 'shiv_chat_guest_token';

function getStoredGuestToken(): string | null {
  try {
    return sessionStorage.getItem(GUEST_TOKEN_STORAGE_KEY) || localStorage.getItem(GUEST_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeGuestToken(token?: string): void {
  if (!token) return;
  try {
    sessionStorage.setItem(GUEST_TOKEN_STORAGE_KEY, token);
    localStorage.setItem(GUEST_TOKEN_STORAGE_KEY, token);
  } catch {
    // ignore storage errors
  }
}

function guestHeaders(): Record<string, string> {
  const token = getStoredGuestToken();
  return token ? { 'X-Chat-Guest-Token': token } : {};
}

export interface ChatUsageSummary {
  userType: 'GUEST' | 'PATIENT' | 'STAFF' | 'ADMIN';
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  maxMessagesPerConversation: number;
  maxMessageLength: number;
  resetAt: string;
  chatbotEnabled: boolean;
  welcomeMessage: string;
  guestToken?: string;
}

export interface ChatNavLink {
  label: string;
  path: string;
}

export interface ChatDoctorChip {
  id: number;
  name: string;
  specialty: string;
  department?: string;
  accepting: boolean;
  consultationFee?: number | null;
}

export interface ChatAppointmentConfirmation {
  appointmentNumber: string;
  tokenNumber: string | null;
  doctorName: string;
  patientName: string;
  dateTime: string;
  visitType: string;
  status: string;
}

export interface ChatMessageMetadata {
  isEmergency?: boolean;
  emergencyHotline?: string;
  links?: ChatNavLink[];
  doctors?: ChatDoctorChip[];
  availableSlots?: {
    doctorId: number;
    doctorName: string;
    date: string;
    slots: string[];
  };
  appointmentConfirmation?: ChatAppointmentConfirmation;
}

export interface ChatMessageItem {
  id: number;
  sender: 'USER' | 'ASSISTANT' | 'SYSTEM';
  content: string;
  createdAt: string;
  metadata?: ChatMessageMetadata | null;
}

export interface ChatConversationSummary {
  id: string;
  title: string | null;
  messageCount: number;
  lastMessageAt: string;
  createdAt: string;
}

export interface ChatConversationDetail extends ChatConversationSummary {
  messages: ChatMessageItem[];
}

export interface SendChatMessageResponse {
  conversationId: string;
  isNewConversation: boolean;
  userMessage: ChatMessageItem;
  assistantMessage: ChatMessageItem;
  usage: ChatUsageSummary;
  guestToken?: string;
}

export interface AdminChatSettings {
  isEnabled: boolean;
  aiProvider: 'auto' | 'builtin' | 'gemini' | 'openai' | 'openai_compatible';
  aiModel: string;
  guestDailyLimit: number;
  patientDailyLimit: number;
  staffDailyLimit: number;
  maxMessagesPerConversation: number;
  maxMessageLength: number;
  maxOutputTokens: number;
  requestsPerMinute: number;
  cooldownSeconds: number;
  dailyTokenBudget: number;
  monthlySpendingBudgetUsd: number;
  retentionDaysGuest: number;
  retentionDaysPatient: number;
  welcomeMessage: string;
  updatedAt: string;
  providerStatus: {
    geminiConfigured: boolean;
    openaiConfigured: boolean;
    customConfigured: boolean;
    envDefaultProvider: string;
  };
}

export interface AdminChatAnalytics {
  overview: {
    totalConversations: number;
    totalMessages: number;
    dailyActiveUsers: number;
    todayMessages: number;
    todayTokens: number;
    todayCostUsd: number;
    monthTokens: number;
    monthCostUsd: number;
    totalInputTokens: number;
    totalOutputTokens: number;
    totalEstimatedCostUsd: number;
    failedRequests: number;
    rateLimitHits: number;
    helpfulFeedback: number;
    unhelpfulFeedback: number;
  };
  dailyTrends: Array<{
    date: string;
    activeUsers: number;
    messages: number;
    tokens: number;
    costUsd: number;
    failedRequests: number;
    rateLimitHits: number;
  }>;
  providerBreakdown: Array<{
    provider: string;
    status: string;
    requests: number;
    tokens: number;
    costUsd: number;
  }>;
  recentFeedback: Array<{
    id: number;
    conversationId: string;
    messageId: number | null;
    isHelpful: boolean;
    rating: number;
    comment: string | null;
    messageSnippet: string | null;
    createdAt: string;
  }>;
}

export const chatApi = {
  async getUsage(): Promise<ChatUsageSummary> {
    const res = await apiClient<ChatUsageSummary>('/chat/usage', {
      headers: guestHeaders(),
    });
    storeGuestToken(res.guestToken);
    return res;
  },

  async sendMessage(message: string, conversationId?: string): Promise<SendChatMessageResponse> {
    const res = await apiClient<SendChatMessageResponse>('/chat/message', {
      method: 'POST',
      headers: guestHeaders(),
      body: JSON.stringify({ message, conversationId }),
    });
    storeGuestToken(res.guestToken);
    return res;
  },

  async listConversations(): Promise<ChatConversationSummary[]> {
    return apiClient<ChatConversationSummary[]>('/chat/conversations', {
      headers: guestHeaders(),
    });
  },

  async getConversation(id: string): Promise<ChatConversationDetail> {
    return apiClient<ChatConversationDetail>(`/chat/conversations/${encodeURIComponent(id)}`, {
      headers: guestHeaders(),
    });
  },

  async deleteConversation(id: string): Promise<{ deleted: boolean; conversationId: string }> {
    return apiClient<{ deleted: boolean; conversationId: string }>(
      `/chat/conversations/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: guestHeaders(),
      }
    );
  },

  async submitFeedback(payload: {
    conversationId: string;
    messageId?: number;
    isHelpful: boolean;
    rating?: number;
    comment?: string;
  }) {
    return apiClient('/chat/feedback', {
      method: 'POST',
      headers: guestHeaders(),
      body: JSON.stringify(payload),
    });
  },

  async getAdminAnalytics(days = 14): Promise<AdminChatAnalytics> {
    return apiClient<AdminChatAnalytics>('/admin/chat/analytics', {
      params: { days },
    });
  },

  async getAdminSettings(): Promise<AdminChatSettings> {
    return apiClient<AdminChatSettings>('/admin/chat/settings');
  },

  async updateAdminSettings(payload: Partial<Omit<AdminChatSettings, 'updatedAt' | 'providerStatus'>>): Promise<AdminChatSettings> {
    return apiClient<AdminChatSettings>('/admin/chat/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
