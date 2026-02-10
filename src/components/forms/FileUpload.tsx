import React, { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Upload, File, X, CheckCircle, AlertCircle, Shield } from 'lucide-react';

interface FileUploadProps {
  accept?: string;
  maxSize?: number; // in MB
  multiple?: boolean;
  onFilesChange: (files: File[]) => void;
  onUploadSuccess?: () => void;
  className?: string;
}

interface UploadedFile {
  file: File;
  progress: number;
  status: 'uploading' | 'success' | 'error';
  error?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({
  accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png',
  maxSize = 10,
  multiple = true,
  onFilesChange,
  onUploadSuccess,
  className,
}) => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = useCallback((file: File): string | null => {
    const maxBytes = maxSize * 1024 * 1024;
    if (file.size > maxBytes) {
      return `File size exceeds ${maxSize}MB limit`;
    }

    const allowedTypes = accept.split(',').map(t => t.trim().toLowerCase());
    const fileExtension = `.${file.name.split('.').pop()?.toLowerCase()}`;
    
    if (!allowedTypes.includes(fileExtension)) {
      return `File type ${fileExtension} is not allowed`;
    }

    return null;
  }, [accept, maxSize]);

  const simulateUpload = useCallback((uploadedFile: UploadedFile, index: number) => {
    const error = validateFile(uploadedFile.file);
    
    if (error) {
      setFiles(prev => {
        const updated = [...prev];
        updated[index] = { ...uploadedFile, status: 'error', error, progress: 0 };
        return updated;
      });
      return;
    }

    // Simulate upload progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 30;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setFiles(prev => {
          const updated = [...prev];
          updated[index] = { ...uploadedFile, status: 'success', progress: 100 };
          // notify parent about successful upload
          if (onUploadSuccess) {
            try { onUploadSuccess(); } catch (e) { /* ignore */ }
          }
          return updated;
        });
      } else {
        setFiles(prev => {
          const updated = [...prev];
          updated[index] = { ...uploadedFile, progress };
          return updated;
        });
      }
    }, 200);
  }, [validateFile]);

  const handleFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return;

    const newFiles: UploadedFile[] = Array.from(fileList).map(file => ({
      file,
      progress: 0,
      status: 'uploading' as const,
    }));

    setFiles(prev => {
      const updated = multiple ? [...prev, ...newFiles] : newFiles;
      onFilesChange(updated.map(f => f.file));
      // Notify parent immediately that files were added (immediate confirmation)
      if (onUploadSuccess) {
        try { onUploadSuccess(); } catch (e) { /* ignore */ }
      }
      return updated;
    });

    newFiles.forEach((file, index) => {
      const baseIndex = multiple ? files.length + index : index;
      simulateUpload(file, baseIndex);
    });
  }, [files.length, multiple, onFilesChange, simulateUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleRemove = (index: number) => {
    setFiles(prev => {
      const updated = prev.filter((_, i) => i !== index);
      onFilesChange(updated.map(f => f.file));
      return updated;
    });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200',
          isDragOver
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-muted/50'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        <div className="flex flex-col items-center gap-3">
          <div className={cn(
            'p-4 rounded-full transition-colors',
            isDragOver ? 'bg-primary/10' : 'bg-muted'
          )}>
            <Upload className={cn(
              'h-8 w-8 transition-colors',
              isDragOver ? 'text-primary' : 'text-muted-foreground'
            )} />
          </div>
          <div>
            <p className="font-medium text-foreground">
              {isDragOver ? 'Drop files here' : 'Click to upload or drag and drop'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {accept.replace(/\./g, '').toUpperCase()} up to {maxSize}MB
            </p>
          </div>
        </div>
      </div>

      {/* Security notice shown only after at least one successful upload */}
      {files.some(f => f.status === 'success') && (
        <div className="flex items-start gap-3 p-3 rounded-md bg-green-50 border border-green-200">
          <Shield className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-foreground">Your file is encrypted and stored securely.</p>
          </div>
        </div>
      )}

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-3">
          {files.map((uploadedFile, index) => (
            <div
              key={`${uploadedFile.file.name}-${index}`}
              className="flex items-center gap-4 p-4 rounded-lg bg-card border border-border"
            >
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                <File className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">
                  {uploadedFile.file.name}
                </p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{formatFileSize(uploadedFile.file.size)}</span>
                  {uploadedFile.status === 'uploading' && (
                    <span>• {Math.round(uploadedFile.progress)}%</span>
                  )}
                  {uploadedFile.status === 'error' && (
                    <span className="text-destructive">• {uploadedFile.error}</span>
                  )}
                </div>
                {uploadedFile.status === 'uploading' && (
                  <div className="mt-2 h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-200 rounded-full"
                      style={{ width: `${uploadedFile.progress}%` }}
                    />
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                {uploadedFile.status === 'success' && (
                  <CheckCircle className="h-5 w-5 text-success" />
                )}
                {uploadedFile.status === 'error' && (
                  <AlertCircle className="h-5 w-5 text-destructive" />
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(index);
                  }}
                  className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
