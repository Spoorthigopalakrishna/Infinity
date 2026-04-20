import React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';

const SecurityIndicators: React.FC = () => {
    return (
        <div className="flex flex-col sm:flex-row gap-4 mt-8">
            <div className="flex-1 bg-card border border-border rounded-xl p-4 flex items-center justify-center gap-3 text-center sm:text-left">
                <div className="p-2 bg-green-500/10 rounded-full">
                    <Lock className="w-5 h-5 text-green-500" />
                </div>
                <div>
                    <p className="text-sm font-medium text-foreground">Your data is encrypted</p>
                    <p className="text-xs text-muted-foreground mt-0.5">End-to-end 256-bit encryption protects all your medical data</p>
                </div>
            </div>

            <div className="flex-1 bg-card border border-border rounded-xl p-4 flex items-center justify-center gap-3 text-center sm:text-left">
                <div className="p-2 bg-blue-500/10 rounded-full">
                    <ShieldCheck className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                    <p className="text-sm font-medium text-foreground">Global Compliance</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Fully compliant with HIPAA (US) & GDPR (EU) standards</p>
                </div>
            </div>
        </div>
    );
};

export default SecurityIndicators;
