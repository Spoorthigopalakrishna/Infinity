export interface ExportOptions {
  format: 'csv' | 'pdf';
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  reportType: 'summary' | 'detailed';
}

export interface ExportState {
  isModalOpen: boolean;
  isExporting: boolean;
  options: ExportOptions;
  errors: Record<string, string>;
}