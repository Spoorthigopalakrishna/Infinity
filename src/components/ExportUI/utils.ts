import { ExportOptions } from './types';

export const mockExportAPI = async (options: ExportOptions): Promise<{ success: boolean; message?: string }> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Simulate random failure (10% chance)
  if (Math.random() < 0.1) {
    return { success: false, message: 'Export failed due to server error' };
  }

  // Simulate download by creating a blob
  const data = `Mock ${options.format.toUpperCase()} data for ${options.reportType} report from ${options.dateRange.start?.toDateString()} to ${options.dateRange.end?.toDateString()}`;
  const blob = new Blob([data], { type: options.format === 'csv' ? 'text/csv' : 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `clinic-performance.${options.format}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return { success: true };
};