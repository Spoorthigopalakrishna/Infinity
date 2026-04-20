import React, { useState } from 'react';
import { Info, ChevronDown, ChevronUp, Database, FileText, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InfoItemProps {
    icon: React.ElementType;
    title: string;
    description: string;
    details: string;
}

const InfoItem: React.FC<InfoItemProps> = ({ icon: Icon, title, description, details }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div className="border border-border/50 rounded-lg overflow-hidden transition-all bg-card hover:border-border">
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-full flex items-center justify-between p-4 bg-muted/20 hover:bg-muted/40 transition-colors focus:outline-none"
                aria-expanded={isExpanded ? "true" : "false"}
            >
                <div className="flex items-center gap-3 text-left">
                    <div className="p-2 bg-primary/10 rounded-md">
                        <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="font-medium text-foreground">{title}</h3>
                        <p className="text-sm text-muted-foreground">{description}</p>
                    </div>
                </div>
                {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                )}
            </button>

            <div
                className={cn(
                    "px-4 text-sm text-foreground/80 overflow-hidden transition-all duration-300 ease-in-out",
                    isExpanded ? "max-h-40 py-4 border-t border-border/50" : "max-h-0 py-0"
                )}
            >
                <p className="leading-relaxed">{details}</p>
            </div>
        </div>
    );
};

const PrivacyInformation: React.FC = () => {
    return (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6 border-b border-border pb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                    <Info className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h2 className="text-xl font-semibold text-foreground">How We Use Your Data</h2>
                    <p className="text-sm text-muted-foreground">Transparent insights into our data handling practices.</p>
                </div>
            </div>

            <div className="space-y-4">
                <InfoItem
                    icon={Database}
                    title="What data is collected?"
                    description="Personal information, medical history, and diagnostics reports."
                    details="We collect basic identity information (name, date of birth) alongside comprehensive medical history such as past diagnoses, prescribed medications, allergies, and laboratory test reports. All sensitive data points are treated with strict confidentiality."
                />
                <InfoItem
                    icon={FileText}
                    title="Why do we use it?"
                    description="For treatment delivery, internal administration, and analytics."
                    details="Your health data enables our clinical team to provide the most accurate diagnoses and effective treatments tailored to your history. Data is also utilized in aggregate to analyze treatment effectiveness and improve operational efficiency."
                />
                <InfoItem
                    icon={Users}
                    title="Who has access to it?"
                    description="Authorized doctors, medical staff, and assigned admins."
                    details="Only care providers directly involved in your treatment have access to your full medical profile. Select administrative staff have restricted access limited to scheduling and billing information. Third-party access strictly requires explicit consent."
                />
            </div>
        </div>
    );
};

export default PrivacyInformation;
