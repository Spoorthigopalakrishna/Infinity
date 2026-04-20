import React, { useState, useRef, useEffect } from 'react';
import { ChatHeader } from '@/components/chat/ChatHeader';
import { MessageBubble } from '@/components/chat/MessageBubble';
import { MessageInput } from '@/components/chat/MessageInput';
import { useAuth } from '@/contexts/AuthContext';

type MessageStatus = 'sent' | 'delivered' | 'read' | 'failed';

interface Message {
    id: number;
    content: string;
    isSender: boolean;
    timestamp: string;
    status: MessageStatus;
    isEncrypted: boolean;
    attachments?: string[];
}

// Mock data for initial messages
const INITIAL_MESSAGES: Message[] = [
    {
        id: 1,
        content: "Hello! I'm Dr. Sarah. How can I help you today?",
        isSender: false,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        status: 'read' as const,
        isEncrypted: true
    },
    {
        id: 2,
        content: "Hi doctor. I've been experiencing mild headaches for the past 2 days.",
        isSender: true,
        timestamp: new Date(Date.now() - 3500000).toISOString(),
        status: 'read' as const,
        isEncrypted: true
    },
    {
        id: 3,
        content: "I see. Are they focused on a specific part of your head or generalized? Any other symptoms like nausea or light sensitivity?",
        isSender: false,
        timestamp: new Date(Date.now() - 3400000).toISOString(),
        status: 'read' as const,
        isEncrypted: true
    }
];

export default function ChatPage() {
    const { user } = useAuth();
    const [messages, setMessages] = useState(INITIAL_MESSAGES);
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const handleSendMessage = (content: string, files: File[]) => {
        if (!content.trim() && files.length === 0) return;

        // Create object URLs for attachments immediately
        const fileUrls = files.map(f => URL.createObjectURL(f));

        const newMessage = {
            id: Date.now(),
            content,
            isSender: true,
            timestamp: new Date().toISOString(),
            status: 'sent' as const,
            isEncrypted: true,
            attachments: fileUrls
        };

        setMessages(prev => [...prev, newMessage]);

        // Simulate doctor typing and replying
        setIsTyping(true);

        // Simulate updating status to "delivered" then "read"
        setTimeout(() => {
            setMessages(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'delivered' } : m));
        }, 1000);

        setTimeout(() => {
            setMessages(prev => prev.map(m => m.id === newMessage.id ? { ...m, status: 'read' } : m));
        }, 2000);

        setTimeout(() => {
            setIsTyping(false);
            setMessages(prev => [
                ...prev,
                {
                    id: Date.now() + 1,
                    content: "Thank you for the update. I'll review your file and get back to you shortly.",
                    isSender: false,
                    timestamp: new Date().toISOString(),
                    status: 'read' as const,
                    isEncrypted: true
                }
            ]);
        }, 4000);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-2rem)] md:h-[calc(100vh-4rem)] bg-background/80 backdrop-blur-md rounded-xl border border-border shadow-md overflow-hidden relative">
            <ChatHeader
                doctorName="Sarah Jenkins"
                isOnline={true}
                specialty="General Practitioner"
            />

            <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
                {/* Date divider */}
                <div className="flex justify-center mb-6 mt-2">
                    <span className="text-[11px] font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full uppercase tracking-wider border border-border/50">
                        Today
                    </span>
                </div>

                <div className="flex flex-col space-y-2">
                    {messages.map((message) => (
                        <MessageBubble key={message.id} {...message} />
                    ))}
                </div>

                {/* Typing indicator */}
                {isTyping && (
                    <div className="flex w-full justify-start mb-4">
                        <div className="bg-card border border-border text-card-foreground rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm inline-flex gap-1 items-center animate-pulse">
                            <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '0ms' }}></span>
                            <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '150ms' }}></span>
                            <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} className="h-1" />
            </div>

            <MessageInput onSendMessage={handleSendMessage} />
        </div>
    );
}
