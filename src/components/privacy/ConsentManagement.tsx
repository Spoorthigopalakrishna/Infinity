import React from 'react';
import { ShieldAlert, CheckCircle2, Circle, CheckSquare, Square, ToggleRight, ToggleLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ConsentState {
    shareWithDoctors: boolean;
    allowResearchUsage: boolean;
}

interface ConsentManagementProps {
    consents: ConsentState;
    onConsentChange: (key: keyof ConsentState, value: boolean) => void;
    onAcceptAll: () => void;
    onRejectAll: () => void;
}

const ConsentManagement: React.FC<ConsentManagementProps> = ({
    consents,
    onConsentChange,
    onAcceptAll,
    onRejectAll,
}) => {
    return (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6 border-b border-border pb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                    <ShieldAlert className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h2 className="text-xl font-semibold text-foreground">Consent Management</h2>
                    <p className="text-sm text-muted-foreground">Manage how your health data is shared and used.</p>
                </div>
            </div>

            <div className="space-y-6">
                {/* Checkbox Consent */}
                <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50 border border-border/50 transition-colors hover:bg-muted/80">
                    <button
                        onClick={() => onConsentChange('shareWithDoctors', !consents.shareWithDoctors)}
                        className="mt-1 focus:outline-none"
                        aria-label="Toggle share with doctors"
                    >
                        {consents.shareWithDoctors ? (
                            <CheckSquare className="w-6 h-6 text-primary" />
                        ) : (
                            <Square className="w-6 h-6 text-muted-foreground" />
                        )}
                    </button>
                    <div className="flex-1">
                        <h3 className="font-medium text-foreground">I agree to share my health data with doctors</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                            Provides authorized medical personnel full access to your medical history, test results, and treatment plans to ensure optimally informed clinical decisions.
                        </p>
                    </div>
                </div>

                {/* Toggle Switch Consent */}
                <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50 border border-border/50 transition-colors hover:bg-muted/80">
                    <div className="flex-1">
                        <h3 className="font-medium text-foreground">Allow data usage for research</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                            Contribute your anonymized health data to strictly monitored medical research programs looking for cures and treatment improvements.
                        </p>
                    </div>
                    <button
                        onClick={() => onConsentChange('allowResearchUsage', !consents.allowResearchUsage)}
                        className={cn(
                            "relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2",
                            consents.allowResearchUsage ? "bg-primary" : "bg-muted-foreground/30"
                        )}
                        role="switch"
                        aria-checked={consents.allowResearchUsage ? "true" : "false"}
                        title="Toggle research data usage"
                    >
                        <span
                            className={cn(
                                "inline-block h-5 w-5 transform rounded-full bg-white transition-transform",
                                consents.allowResearchUsage ? "translate-x-6" : "translate-x-1"
                            )}
                        />
                    </button>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-3 mt-6 pt-4 border-t border-border">
                <button
                    onClick={onRejectAll}
                    className="px-4 py-2 border border-destructive text-destructive hover:bg-destructive/10 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-destructive focus:ring-offset-2"
                >
                    Reject All
                </button>
                <button
                    onClick={onAcceptAll}
                    className="px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                    Accept All
                </button>
            </div>
        </div>
    );
};

export default ConsentManagement;
