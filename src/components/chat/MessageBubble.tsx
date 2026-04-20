import React from 'react';
import { Check, CheckCheck, Lock } from 'lucide-react';
import { format } from 'date-fns';

interface MessageProps {
    content: string;
    isSender: boolean;
    timestamp: string;
    status: 'sent' | 'delivered' | 'read' | 'failed';
    isEncrypted: boolean;
    attachments?: string[];
}

export const MessageBubble: React.FC<MessageProps> = ({
    content, isSender, timestamp, status, isEncrypted, attachments = []
}) => {
    return (
        <div className={`flex w-full ${isSender ? 'justify-end' : 'justify-start'} mb-4`}>
            <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${isSender
                    ? 'bg-primary text-primary-foreground rounded-br-sm'
                    : 'bg-card border border-border text-card-foreground rounded-bl-sm'
                    }`}
                role="article"
                aria-label={`Message ${isSender ? 'sent by you' : 'received'} at ${format(new Date(timestamp), 'p')}`}
            >
                {attachments.length > 0 && (
                    <div className="mb-2 flex flex-wrap gap-2">
                        {attachments.map((url, index) => (
                            <img key={index} src={url} alt="Secure attachment" className="w-full max-w-[200px] h-auto rounded-lg object-cover" />
                        ))}
                    </div>
                )}
                <div className="text-[15px] leading-relaxed break-words whitespace-pre-wrap">{content}</div>

                <div className={`flex items-center justify-end gap-1 mt-1 text-[11px] ${isSender ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
                    {isEncrypted && <Lock size={10} className="mr-0.5" aria-label="End-to-end encrypted" aria-hidden="false" />}
                    <span>{format(new Date(timestamp), 'p')}</span>
                    {isSender && (
                        <span className="ml-1" aria-label={`Status: ${status}`}>
                            {status === 'sent' && <Check size={14} />}
                            {status === 'delivered' && <CheckCheck size={14} className="opacity-70" />}
                            {status === 'read' && <CheckCheck size={14} className="text-secondary" />}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};
