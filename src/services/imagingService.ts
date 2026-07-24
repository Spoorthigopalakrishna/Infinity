import api from '@/lib/api';

export interface ImagingFinding {
  description: string;
  severity: 'Normal' | 'Mild' | 'Moderate' | 'Severe';
  region: string;
  significance: string;
}

export interface ImagingAnalysisResult {
  imageType: string;
  bodyRegion: string;
  quality: string;
  findings: ImagingFinding[];
  overallAssessment: string;
  normalFindings: string[];
  abnormalFindings: string[];
  confidenceScore: number;
  urgency: 'Routine' | 'Prompt' | 'Urgent';
  recommendations: string[];
  disclaimer: string;
}

export interface ImagingResponse {
  resultId: string;
  analysis: ImagingAnalysisResult;
  fileName: string;
}

export const imagingService = {
  async analyzeImage(file: File, imageType: string, bodyRegion?: string): Promise<ImagingResponse> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('imageType', imageType);
    if (bodyRegion) formData.append('bodyRegion', bodyRegion);

    const response = await api.post<ImagingResponse>('/ai/imaging', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  async getHistory(): Promise<Array<{ id: string; imageType: string; fileName: string; aiAnalysis: ImagingAnalysisResult; createdAt: string }>> {
    const response = await api.get('/ai/imaging-history');
    return response.data;
  },
};

export default imagingService;
