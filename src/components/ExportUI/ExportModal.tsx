import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Button } from '../ui/button';
import { ExportOptions, ExportState } from './types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (options: ExportOptions) => void;
  state: ExportState;
  setState: React.Dispatch<React.SetStateAction<ExportState>>;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, onConfirm, state, setState }) => {
  const [localOptions, setLocalOptions] = useState<ExportOptions>(state.options);

  useEffect(() => {
    setLocalOptions(state.options);
  }, [state.options]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!localOptions.dateRange.start || !localOptions.dateRange.end) {
      errors.dateRange = 'Date range is required';
    } else if (localOptions.dateRange.start > localOptions.dateRange.end) {
      errors.dateRange = 'Start date must be before end date';
    }
    setState(prev => ({ ...prev, errors }));
    return Object.keys(errors).length === 0;
  };

  const handleConfirm = () => {
    if (validate()) {
      onConfirm(localOptions);
    }
  };

  const handleClose = () => {
    setState(prev => ({ ...prev, errors: {} }));
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="fixed inset-0 z-50 flex items-center justify-center">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-modal-title"
          tabIndex={-1}
          className="bg-card border border-border rounded-lg shadow-lg max-w-md w-full mx-4 p-6"
        >
          <div className="flex items-center justify-between">
            <DialogTitle id="export-modal-title" className="text-lg font-medium text-foreground">Export Report</DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              aria-label="Close export modal"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="format" className="block text-sm font-medium text-foreground mb-1.5">File Format</label>
              <select
                id="format"
                value={localOptions.format}
                onChange={(e) => setLocalOptions(prev => ({ ...prev, format: e.target.value as 'csv' | 'pdf' }))}
                className="block w-full px-3 py-2.5 rounded-md border border-border bg-background text-foreground shadow-sm focus:border-primary focus:ring-primary sm:text-sm transition-colors"
                title="File Format"
              >
                <option value="csv">CSV</option>
                <option value="pdf">PDF</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Date Range</label>
              <div className="flex space-x-2">
                <input
                  type="date"
                  aria-label="Start Date"
                  title="Start Date"
                  value={localOptions.dateRange.start?.toISOString().split('T')[0] || ''}
                  onChange={(e) => setLocalOptions(prev => ({
                    ...prev,
                    dateRange: { ...prev.dateRange, start: e.target.value ? new Date(e.target.value) : null }
                  }))}
                  className="block w-full px-3 py-2.5 rounded-md border border-border bg-background text-foreground shadow-sm focus:border-primary focus:ring-primary sm:text-sm transition-colors"
                />
                <input
                  type="date"
                  aria-label="End Date"
                  title="End Date"
                  value={localOptions.dateRange.end?.toISOString().split('T')[0] || ''}
                  onChange={(e) => setLocalOptions(prev => ({
                    ...prev,
                    dateRange: { ...prev.dateRange, end: e.target.value ? new Date(e.target.value) : null }
                  }))}
                  className="block w-full px-3 py-2.5 rounded-md border border-border bg-background text-foreground shadow-sm focus:border-primary focus:ring-primary sm:text-sm transition-colors"
                />
              </div>
              {state.errors.dateRange && <p className="mt-1 text-sm text-destructive">{state.errors.dateRange}</p>}
            </div>

            <div>
              <label htmlFor="reportType" className="block text-sm font-medium text-foreground mb-1.5">Report Type</label>
              <select
                id="reportType"
                value={localOptions.reportType}
                onChange={(e) => setLocalOptions(prev => ({ ...prev, reportType: e.target.value as 'summary' | 'detailed' }))}
                className="block w-full px-3 py-2.5 rounded-md border border-border bg-background text-foreground shadow-sm focus:border-primary focus:ring-primary sm:text-sm transition-colors"
                title="Report Type"
              >
                <option value="summary">Summary</option>
                <option value="detailed">Detailed</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            <Button variant="ghost" onClick={handleClose} className="px-4 py-2 text-sm">
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirm} disabled={state.isExporting} className="px-4 py-2 text-sm">
              {state.isExporting ? 'Exporting...' : 'Confirm Export'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};