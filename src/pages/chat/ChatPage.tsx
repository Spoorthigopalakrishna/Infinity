import React, { useState, useRef, useEffect } from 'react';
import { ChatHeader } from '@/components/chat/ChatHeader';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { MessageInput } from '@/components/chat/MessageInput';
import { useAuth } from '@/contexts/AuthContext';
import chatService, { ChatMessageItem } from '@/services/chatService';
import { Button } from '@/components/ui/button';
import { Trash2, RefreshCw, Bot } from 'lucide-react';
import { toast } from 'sonner';

type MessageStatus = 'sent' | 'delivered' | 'read' | 'failed';

interface Message {
  id: number | string;
  content: string;
  isSender: boolean;
  timestamp: string;
  status: MessageStatus;
  isEncrypted: boolean;
  attachments?: string[];
}

const INITIAL_WELCOME: Message = {
  id: 'welcome',
  content: "Hello! I am Infinity Medical AI Assistant powered by Gemini. How can I assist you with your health questions, symptoms, or medical reports today?",
  isSender: false,
  timestamp: new Date().toISOString(),
  status: 'read',
  isEncrypted: true,
};

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([INITIAL_WELCOME]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Load chat history from server on mount
  useEffect(() => {
    async function loadHistory() {
      try {
        setIsLoadingHistory(true);
        const history = await chatService.getChatHistory();
        if (history && history.length > 0) {
          const formatted: Message[] = history.map((msg) => ({
            id: msg.id,
            content: msg.content,
            isSender: msg.role === 'user',
            timestamp: msg.createdAt || new Date().toISOString(),
            status: 'read',
            isEncrypted: true,
          }));
          setMessages([INITIAL_WELCOME, ...formatted]);
        }
      } catch (error) {
        console.warn('Failed to load chat history:', error);
      } finally {
        setIsLoadingHistory(false);
      }
    }

    loadHistory();
  }, []);

  const handleSendMessage = async (content: string, files: File[]) => {
    if (!content.trim() && files.length === 0) return;

    const userMsgId = Date.now();
    const fileUrls = files.map((f) => URL.createObjectURL(f));

    const userMessage: Message = {
      id: userMsgId,
      content,
      isSender: true,
      timestamp: new Date().toISOString(),
      status: 'sent',
      isEncrypted: true,
      attachments: fileUrls,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      // Map current messages for API context
      const historyForApi: ChatMessageItem[] = messages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({
          id: m.id,
          role: m.isSender ? 'user' : 'assistant',
          content: m.content,
        }));

      const aiReply = await chatService.sendMessage(content, historyForApi);

      setMessages((prev) =>
        prev.map((m) => (m.id === userMsgId ? { ...m, status: 'read' } : m))
      );

      const aiMessage: Message = {
        id: Date.now() + 1,
        content: aiReply,
        isSender: false,
        timestamp: new Date().toISOString(),
        status: 'read',
        isEncrypted: true,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error: any) {
      console.error('Chat error:', error);
      toast.error(error.message || 'Failed to get response from AI assistant');

      setMessages((prev) =>
        prev.map((m) => (m.id === userMsgId ? { ...m, status: 'failed' } : m))
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearHistory = async () => {
    try {
      await chatService.clearHistory();
      setMessages([INITIAL_WELCOME]);
      toast.success('Chat history cleared.');
    } catch {
      toast.error('Failed to clear history.');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-2rem)] md:h-[calc(100vh-4rem)] bg-background/80 backdrop-blur-md rounded-xl border border-border shadow-md overflow-hidden relative">
      <div className="flex items-center justify-between border-b border-border bg-card/50 pr-4">
        <ChatHeader
          doctorName="Infinity AI Medical Assistant"
          isOnline={true}
          specialty="Gemini 24/7 Clinical Assistant"
        />
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClearHistory}
          className="text-xs text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Clear Chat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
        {/* Date divider */}
        <div className="flex justify-center mb-6 mt-2">
          <span className="text-[11px] font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full uppercase tracking-wider border border-border/50 flex items-center gap-1.5">
            <Bot className="h-3 w-3 text-primary" />
            AI Clinical Consultation Session
          </span>
        </div>

        <div className="flex flex-col space-y-3">
          {messages.map((message) => (
            <MessageBubble key={message.id} {...message} />
          ))}
        </div>

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex w-full justify-start mb-4 mt-2">
            <div className="bg-card border border-border text-card-foreground rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm inline-flex gap-1.5 items-center">
              <Bot className="h-4 w-4 text-primary animate-pulse" />
              <span className="text-xs text-muted-foreground font-medium">Gemini AI is analyzing & generating medical guidance...</span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-1" />
      </div>

      <MessageInput onSendMessage={handleSendMessage} />
    </div>
  );
}
