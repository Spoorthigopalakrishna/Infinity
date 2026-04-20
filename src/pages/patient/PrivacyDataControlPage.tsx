import React, { useState } from 'react';
import ConsentManagement, { ConsentState } from '../../components/privacy/ConsentManagement';
import PrivacyInformation from '../../components/privacy/PrivacyInformation';
import DataRights from '../../components/privacy/DataRights';
import SecurityIndicators from '../../components/privacy/SecurityIndicators';
import ConsentHistory, { ConsentLog } from '../../components/privacy/ConsentHistory';
import { ShieldAlert, Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'sonner';

/**
 * Privacy & Data Control Page
 * Centralized settings page for managing GDPR/HIPAA compliance data rights and consent.
 */
const PrivacyDataControlPage: React.FC = () => {
    const navigate = useNavigate();

    const [consents, setConsents] = useState<ConsentState>({
        shareWithDoctors: false,
        allowResearchUsage: false,
    });

    const [logs, setLogs] = useState<ConsentLog[]>([
        {
            id: '1',
            type: 'Initial Privacy Policy Acceptance',
            date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
            action: 'Granted'
        }
    ]);

    const [isSaving, setIsSaving] = useState(false);

    // Handle individual consent toggles
    const handleConsentChange = (key: keyof ConsentState, value: boolean) => {
        setConsents((prev) => ({ ...prev, [key]: value }));
    };

    // Handle Accept All
    const handleAcceptAll = () => {
        setConsents({
            shareWithDoctors: true,
            allowResearchUsage: true,
        });
        toast.success('All consents accepted');
    };

    // Handle Reject All
    const handleRejectAll = () => {
        setConsents({
            shareWithDoctors: false,
            allowResearchUsage: false,
        });
        toast.success('All optional consents rejected');
    };

    // Handle Save
    const handleSavePreferences = () => {
        setIsSaving(true);
        // Mock API call to save preferences
        setTimeout(() => {
            setIsSaving(false);

            // Add log
            const newLogs: ConsentLog[] = [];
            if (consents.shareWithDoctors) {
                newLogs.push({ id: Date.now().toString() + '1', type: 'Share with Doctors', date: new Date().toISOString(), action: 'Granted' });
            } else {
                newLogs.push({ id: Date.now().toString() + '2', type: 'Share with Doctors', date: new Date().toISOString(), action: 'Revoked' });
            }

            setLogs((prev) => [...newLogs, ...prev].slice(0, 10)); // Keep last 10
            toast.success('Privacy preferences saved successfully.');
        }, 800);
    };

    // Mock API for Data rights
    const handleDownloadData = async () => {
        return new Promise<void>((resolve) => {
            setTimeout(() => {
                resolve();
            }, 1500);
        });
    };

    const handleDeleteData = async () => {
        return new Promise<void>((resolve) => {
            setTimeout(() => {
                resolve();
            }, 2000);
        });
    };

    const handleEditInformation = () => {
        // Usually reroutes to profile edit
        navigate('/patient/profile');
    };

    return (
        <div className="min-h-screen bg-background p-4 sm:p-8">
            <div className="max-w-4xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-col">
                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors focus:outline-none"
                        >
                            <ArrowLeft className="w-4 h-4 mr-1" />
                            Back
                        </button>
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-primary/10 rounded-xl">
                                <ShieldAlert className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold font-display text-foreground tracking-tight">Privacy & Data Control</h1>
                                <p className="text-muted-foreground">Manage your privacy settings and exercise your data rights.</p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={handleSavePreferences}
                        disabled={isSaving}
                        className="flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-medium rounded-xl hover:bg-primary/90 transition-all disabled:opacity-70 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    >
                        <Save className="w-4 h-4" />
                        {isSaving ? 'Saving...' : 'Save Preferences'}
                    </button>
                </div>

                <SecurityIndicators />

                {/* Two Column Layout for Desktop */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                    <div className="space-y-8">
                        <ConsentManagement
                            consents={consents}
                            onConsentChange={handleConsentChange}
                            onAcceptAll={handleAcceptAll}
                            onRejectAll={handleRejectAll}
                        />
                        <DataRights
                            onDownloadData={handleDownloadData}
                            onEditInformation={handleEditInformation}
                            onDeleteData={handleDeleteData}
                        />
                    </div>

                    <div className="space-y-8">
                        <PrivacyInformation />
                        <ConsentHistory history={logs} />
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PrivacyDataControlPage;
