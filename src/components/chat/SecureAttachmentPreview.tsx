import React, { useState, useEffect } from 'react';
import { Paperclip, X } from 'lucide-react';

export const SecureAttachmentPreview: React.FC<{ file: File, onRemove: () => void }> = ({ file, onRemove }) => {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        // Uses URL.createObjectURL to keep the file in memory rather than forcing a download or filesystem caching
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);

        // CRITICAL: Prevent memory leaks and force URL revocation on unmount
        return () => URL.revokeObjectURL(url);
    }, [file]);

    return (
        <div className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-md mb-2 w-max">
            {file.type.startsWith('image/') && previewUrl ? (
                <img src={previewUrl} alt="Preview" className="h-10 w-10 object-cover rounded" />
            ) : (
                <div className="h-10 w-10 bg-slate-200 flex items-center justify-center rounded">
                    <Paperclip size={16} className="text-slate-500" />
                </div>
            )}
            <span className="text-xs text-slate-600 truncate max-w-[150px] font-medium">{file.name}</span>
            <button
                type="button"
                onClick={onRemove}
                className="p-1 hover:bg-slate-200 rounded-full ml-1"
                aria-label="Remove attachment"
            >
                <X size={14} className="text-slate-500" />
            </button>
        </div>
    );
};
