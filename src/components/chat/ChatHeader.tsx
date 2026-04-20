import React from 'react';
import { ShieldCheck, User, Video, Phone, MoreVertical } from 'lucide-react';

export const ChatHeader: React.FC<{ doctorName: string, isOnline: boolean, specialty?: string }> = ({ doctorName, isOnline, specialty }) => {
    return (
        <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-background sticky top-0 z-10 w-full">
            <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 bg-muted rounded-full flex items-center justify-center border border-border">
                    <User className="text-muted-foreground h-6 w-6" />
                    <span
                        className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background ${isOnline ? 'bg-success' : 'bg-muted-foreground'}`}
                        aria-label={isOnline ? "Online" : "Offline"}
                    />
                </div>
                <div>
                    <h2 className="font-semibold text-foreground text-sm md:text-base leading-tight">Dr. {doctorName}</h2>
                    <div className="flex items-center gap-2">
                        <p className="text-xs text-muted-foreground">{specialty || (isOnline ? 'Active now' : 'Away')}</p>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
                {/* Security Indicator */}
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-success/10 text-success rounded-full text-xs font-medium border border-success/20" title="Messages are end-to-end encrypted">
                    <ShieldCheck size={14} />
                    <span>End-to-End Encrypted</span>
                </div>
                {/* Mobile Security Indicator */}
                <div className="sm:hidden flex items-center justify-center h-8 w-8 text-success bg-success/10 rounded-full">
                    <ShieldCheck size={16} />
                </div>

                <button className="h-8 w-8 flex items-center justify-center text-muted-foreground hover:text-accent hover:bg-accent/10 rounded-full transition-colors">
                    <Video size={18} />
                </button>
                <button className="h-8 w-8 flex items-center justify-center text-muted-foreground hover:text-accent hover:bg-accent/10 rounded-full transition-colors">
                    <Phone size={18} />
                </button>
                <button className="h-8 w-8 flex items-center justify-center text-muted-foreground hover:text-accent hover:bg-accent/10 rounded-full transition-colors">
                    <MoreVertical size={18} />
                </button>
            </div>
        </header>
    );
};
