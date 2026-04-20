import React, { useState } from 'react';
import { DownloadCloud, Edit3, Trash2, X, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@radix-ui/react-dialog';

interface DataRightsProps {
    onDownloadData: () => Promise<void>;
    onEditInformation: () => void;
    onDeleteData: () => Promise<void>;
}

const DataRights: React.FC<DataRightsProps> = ({ onDownloadData, onEditInformation, onDeleteData }) => {
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

    // Loading states
    const [isDownloading, setIsDownloading] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // Feedback states
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const handleDownload = async () => {
        setIsDownloading(true);
        setFeedback(null);
        try {
            await onDownloadData();
            setFeedback({ type: 'success', message: 'Data download initiated successfully.' });
        } catch {
            setFeedback({ type: 'error', message: 'Failed to download data. Please try again later.' });
        } finally {
            setIsDownloading(false);
        }
    };

    const handleDeleteConfirm = async () => {
        setIsDeleting(true);
        setFeedback(null);
        try {
            await onDeleteData();
            setDeleteModalOpen(false);
            setFeedback({ type: 'success', message: 'Data deletion request submitted successfully.' });
        } catch {
            setFeedback({ type: 'error', message: 'Failed to submit deletion request.' });
            setDeleteModalOpen(false); // Close on error to show feedback
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6 border-b border-border pb-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                    <Trash2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                    <h2 className="text-xl font-semibold text-foreground">Your Data Rights</h2>
                    <p className="text-sm text-muted-foreground">Exercise your GDPR rights regarding personal data.</p>
                </div>
            </div>

            {feedback && (
                <div className={`p-4 mb-6 rounded-lg flex items-center gap-3 ${feedback.type === 'success' ? 'bg-green-500/10 text-green-500' : 'bg-destructive/10 text-destructive'}`}>
                    {feedback.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                    <p className="text-sm font-medium">{feedback.message}</p>
                </div>
            )}

            <div className="space-y-4">
                {/* Download Data */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-muted/20 border border-border/50">
                    <div>
                        <h3 className="font-medium text-foreground flex items-center gap-2">
                            <DownloadCloud className="w-4 h-4 text-muted-foreground" />
                            Download My Data
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">Get a copy of all your available medical records and preferences.</p>
                    </div>
                    <button
                        onClick={handleDownload}
                        disabled={isDownloading}
                        className="mt-4 sm:mt-0 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-70 flex items-center justify-center gap-2"
                    >
                        {isDownloading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {isDownloading ? 'Downloading...' : 'Request Data'}
                    </button>
                </div>

                {/* Edit Information */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-muted/20 border border-border/50">
                    <div>
                        <h3 className="font-medium text-foreground flex items-center gap-2">
                            <Edit3 className="w-4 h-4 text-muted-foreground" />
                            Edit My Information
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">Update incorrect or outdated personal and contact information.</p>
                    </div>
                    <button
                        onClick={onEditInformation}
                        className="mt-4 sm:mt-0 px-4 py-2 border border-border hover:bg-muted rounded-lg text-sm font-medium text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    >
                        Edit Profile
                    </button>
                </div>

                {/* Delete Data */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-destructive/5 border border-destructive/20">
                    <div>
                        <h3 className="font-medium text-destructive flex items-center gap-2">
                            <Trash2 className="w-4 h-4" />
                            Delete My Data
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">Permanently remove your account and all associated data records.</p>
                    </div>
                    <button
                        onClick={() => setDeleteModalOpen(true)}
                        className="mt-4 sm:mt-0 px-4 py-2 border border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-destructive focus:ring-offset-2"
                    >
                        Delete Account
                    </button>
                </div>
            </div>

            {/* Confirmation Modal for Deletion */}
            <Dialog open={isDeleteModalOpen} onOpenChange={setDeleteModalOpen}>
                <DialogContent className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
                    <div className="bg-card border border-border rounded-xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between mb-2">
                            <DialogTitle className="text-xl font-semibold text-destructive flex items-center gap-2">
                                <AlertTriangle className="w-6 h-6" />
                                Confirm Deletion
                            </DialogTitle>
                            <button
                                onClick={() => setDeleteModalOpen(false)}
                                className="p-1 rounded-md text-muted-foreground hover:bg-muted transition-colors focus:outline-none"
                                aria-label="Close modal"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-sm text-muted-foreground mt-4 mb-6 leading-relaxed">
                            Are you absolutely sure you want to delete your data? This action is <span className="font-semibold text-foreground">permanent, irreversible</span>, and will remove all clinical history, appointments, and messages from our servers.
                        </p>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
                            <button
                                onClick={() => setDeleteModalOpen(false)}
                                disabled={isDeleting}
                                className="px-4 py-2 text-sm font-medium text-foreground bg-muted hover:bg-muted/80 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteConfirm}
                                disabled={isDeleting}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-70 rounded-lg transition-colors focus:outline-none flex items-center justify-center gap-2"
                            >
                                {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                                Yes, Delete My Data
                            </button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default DataRights;
