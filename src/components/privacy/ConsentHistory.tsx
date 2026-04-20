import React from 'react';
import { History, Calendar } from 'lucide-react';

export interface ConsentLog {
    id: string;
    type: string;
    date: string;
    action: 'Granted' | 'Revoked';
}

interface ConsentHistoryProps {
    history: ConsentLog[];
}

const ConsentHistory: React.FC<ConsentHistoryProps> = ({ history }) => {
    return (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6 border-b border-border pb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                    <History className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h2 className="text-xl font-semibold text-foreground">Consent History</h2>
                    <p className="text-sm text-muted-foreground">Review your past data sharing preferences and changes.</p>
                </div>
            </div>

            <div className="space-y-4">
                {history.length > 0 ? (
                    history.map((log) => (
                        <div key={log.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-muted/20 border border-border/50 hover:bg-muted/40 transition-colors">
                            <div>
                                <p className="text-sm font-medium text-foreground">{log.type}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Calendar className="w-3 h-3 text-muted-foreground" />
                                    <span className="text-xs text-muted-foreground">{new Date(log.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })} at {new Date(log.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                            </div>
                            <div className="mt-2 sm:mt-0">
                                <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${log.action === 'Granted'
                                            ? 'bg-green-500/10 text-green-500 border-green-500/20'
                                            : 'bg-destructive/10 text-destructive border-destructive/20'
                                        }`}
                                >
                                    {log.action}
                                </span>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-8">
                        <History className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">No consent history available.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ConsentHistory;
