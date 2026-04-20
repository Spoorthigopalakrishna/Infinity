import React, { useState, useCallback } from 'react';
import { ExportButton } from './ExportButton';
import { ExportModal } from './ExportModal';
import { ExportOptions, ExportState } from './types';
import { mockExportAPI } from './utils';

interface ExportUIProps {
  hasData: boolean;
}

export const ExportUI: React.FC<ExportUIProps> = ({ hasData }) => {
  const [state, setState] = useState<ExportState>({
    isModalOpen: false,
    isExporting: false,
    options: {
      format: 'csv',
      dateRange: { start: null, end: null },
      reportType: 'summary',
    },
    errors: {},
  });

  const handleExportClick = useCallback((format: 'csv' | 'pdf') => {
    setState(prev => ({
      ...prev,
      options: { ...prev.options, format },
      isModalOpen: true,
    }));
  }, []);

  const handleModalClose = useCallback(() => {
    setState(prev => ({ ...prev, isModalOpen: false }));
  }, []);

  const handleConfirmExport = useCallback(async (options: ExportOptions) => {
    setState(prev => ({ ...prev, isExporting: true, errors: {} }));

    try {
      const result = await mockExportAPI(options);
      if (result.success) {
        setState(prev => ({ ...prev, isModalOpen: false, isExporting: false }));
      } else {
        setState(prev => ({
          ...prev,
          isExporting: false,
          errors: { general: result.message || 'Export failed' }
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        isExporting: false,
        errors: { general: 'An unexpected error occurred' }
      }));
    }
  }, []);

  return (
    <div>
      <ExportButton
        hasData={hasData}
        isExporting={state.isExporting}
        onExport={handleExportClick}
      />
      <ExportModal
        isOpen={state.isModalOpen}
        onClose={handleModalClose}
        onConfirm={handleConfirmExport}
        state={state}
        setState={setState}
      />
      {state.errors.general && (
        <div className="mt-2 text-sm text-red-600" role="alert">
          {state.errors.general}
        </div>
      )}
    </div>
  );
};