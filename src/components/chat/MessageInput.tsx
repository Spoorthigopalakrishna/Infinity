import React, { useState, useRef } from 'react';
import { Paperclip, Send, Mic } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SecureAttachmentPreview } from './SecureAttachmentPreview';

interface MessageInputProps {
    onSendMessage: (content: string, files: File[]) => void;
}

export const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage }) => {
    const [content, setContent] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (content.trim() || files.length > 0) {
            onSendMessage(content, files);
            setContent('');
            setFiles([]);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(prev => [...prev, ...Array.from(e.target.files as FileList)]);
        }
    };

    return (
        <div className="p-4 bg-background border-t border-border">
            {/* Attachment Previews */}
            {files.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                    {files.map((file, index) => (
                        <SecureAttachmentPreview
                            key={index}
                            file={file}
                            onRemove={() => setFiles(prev => prev.filter((_, i) => i !== index))}
                        />
                    ))}
                </div>
            )}

            <form onSubmit={handleSubmit} className="flex items-end gap-2">
                <div className="flex-1 bg-card border border-border rounded-2xl flex items-center pr-2 overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                    <input
                        type="file"
                        multiple
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*,.pdf,.doc,.docx"
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="p-3 text-muted-foreground"
                        onClick={() => fileInputRef.current?.click()}
                        aria-label="Attach file"
                    >
                        <Paperclip size={20} />
                    </Button>

                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type a message privately..."
                        className="flex-1 max-h-32 min-h-[44px] py-3 bg-transparent border-none focus:outline-none focus:ring-0 resize-none text-[15px]"
                        rows={1}
                        // Security: Prevent auto-complete for PHI
                        autoComplete="off"
                        autoCorrect="on"
                    />

                    <Button type="button" variant="ghost" size="icon" className="p-3 text-muted-foreground" aria-label="Start voice message">
                        <Mic size={20} />
                    </Button>
                </div>

                <Button
                    type="submit"
                    disabled={!content.trim() && files.length === 0}
                    className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors shadow-sm"
                    aria-label="Send message"
                >
                    <Send size={18} className="ml-1" />
                </Button>
            </form>
            <div className="mt-2 text-center">
                <span className="text-[10px] text-muted-foreground">Information is encrypted end-to-end.</span>
            </div>
        </div>
    );
};
