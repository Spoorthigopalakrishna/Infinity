import api from '@/lib/api';

export interface ChatMessageItem {
  id: string | number;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string;
}

export const chatService = {
  async getChatHistory(): Promise<ChatMessageItem[]> {
    try {
      const response = await api.get<ChatMessageItem[]>('/ai/chat-history');
      return response.data;
    } catch (error) {
      console.warn('Failed to fetch chat history from server:', error);
      return [];
    }
  },

  async sendMessage(message: string, history: ChatMessageItem[]): Promise<string> {
    try {
      const response = await api.post<{ message: string; messageId: string }>('/ai/chat', {
        message,
        history,
      });
      return response.data.message;
    } catch (error: any) {
      console.error('Chat API error:', error);
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to send message to AI assistant. Please ensure the backend server is running.');
    }
  },

  async clearHistory(): Promise<void> {
    try {
      await api.delete('/ai/chat-history');
    } catch (error) {
      console.error('Failed to clear chat history:', error);
    }
  },
};

export default chatService;
