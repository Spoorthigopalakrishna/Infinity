import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  FileScan,
  Upload,
  Brain,
  CheckCircle2,
  AlertTriangle,
  Info,
  Loader2,
  Sparkles,
  ShieldAlert,
  Eye,
  Activity,
} from 'lucide-react';
import imagingService, { ImagingAnalysisResult } from '@/services/imagingService';

const IMAGE_TYPES = [
  { id: 'Chest X-Ray', name: 'Chest X-Ray', category: 'X-Ray' },
  { id: 'Brain CT Scan', name: 'Brain CT Scan', category: 'CT Scan' },
  { id: 'Brain MRI', name: 'Brain MRI', category: 'MRI' },
  { id: 'Abdominal CT', name: 'Abdominal CT', category: 'CT Scan' },
  { id: 'Musculoskeletal X-Ray', name: 'Bone / Joint X-Ray', category: 'X-Ray' },
  { id: 'Dental Panorama', name: 'Dental Panorama', category: 'Dental' },
  { id: 'Mammogram', name: 'Mammogram', category: 'Mammogram' },
  { id: 'Ultrasound', name: 'Ultrasound', category: 'Ultrasound' },
];

const BODY_REGIONS = [
  'Chest / Lungs', 'Brain / Head', 'Abdomen', 'Spine / Back',
  'Limbs / Joints', 'Dental / Jaw', 'Pelvis', 'Heart', 'Unspecified'
];

export default function MedicalImagingPage() {
  const [selectedImageType, setSelectedImageType] = useState('Chest X-Ray');
  const [selectedBodyRegion, setSelectedBodyRegion] = useState('Chest / Lungs');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ImagingAnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrorMessage('Please select a valid image file (JPEG, PNG, WEBP).');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setErrorMessage(null);
      setAnalysisResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setErrorMessage('Please upload a medical image to analyze.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const response = await imagingService.analyzeImage(
        selectedFile,
        selectedImageType,
        selectedBodyRegion
      );
      setAnalysisResult(response.analysis);
    } catch (error: any) {
      console.error('Imaging analysis error:', error);
      setErrorMessage(
        error.response?.data?.message ||
        'Failed to analyze medical image. Ensure backend server is running and GEMINI_API_KEY is configured.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'Urgent':
        return <Badge variant="destructive" className="px-3 py-1 font-semibold">🔴 Urgent Review Required</Badge>;
      case 'Prompt':
        return <Badge className="bg-amber-500 text-white px-3 py-1 font-semibold">🟡 Prompt Review Suggested</Badge>;
      default:
        return <Badge variant="secondary" className="px-3 py-1 font-semibold">🟢 Routine Review</Badge>;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Severe':
        return <Badge variant="destructive">Severe</Badge>;
      case 'Moderate':
        return <Badge className="bg-amber-500 text-white">Moderate</Badge>;
      case 'Mild':
        return <Badge className="bg-yellow-500 text-white">Mild</Badge>;
      default:
        return <Badge className="bg-emerald-600 text-white">Normal</Badge>;
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/40 p-6 rounded-2xl border border-blue-500/20 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-5 w-5 text-blue-400" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground">AI Medical Imaging Analysis</h1>
          </div>
          <p className="text-muted-foreground text-sm">
            Upload X-rays, CT scans, MRIs, or dental images for instant AI computer vision assessment
          </p>
        </div>
        <Badge variant="outline" className="w-fit bg-blue-500/10 text-blue-400 border-blue-500/30 px-3 py-1 text-xs">
          Powered by Gemini Vision AI
        </Badge>
      </div>

      {errorMessage && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Analysis Error</AlertTitle>
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Image Selection & Upload */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-border shadow-md">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileScan className="h-5 w-5 text-primary" />
                Upload Image
              </CardTitle>
              <CardDescription>Select the image type and upload your medical scan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Image Type Selection */}
              <div>
                <Label className="text-sm font-semibold mb-2 block">Scan Modality</Label>
                <div className="grid grid-cols-2 gap-2">
                  {IMAGE_TYPES.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setSelectedImageType(type.name)}
                      className={`text-left p-2.5 rounded-lg border text-xs font-medium transition-all ${
                        selectedImageType === type.name
                          ? 'border-primary bg-primary/10 text-primary font-semibold shadow-sm'
                          : 'border-border bg-card hover:bg-accent hover:text-accent-foreground'
                      }`}
                    >
                      {type.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Body Region */}
              <div>
                <Label className="text-sm font-semibold mb-2 block">Body Region</Label>
                <select
                  value={selectedBodyRegion}
                  onChange={(e) => setSelectedBodyRegion(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {BODY_REGIONS.map((region) => (
                    <option key={region} value={region}>{region}</option>
                  ))}
                </select>
              </div>

              {/* File Dropzone */}
              <div>
                <Label className="text-sm font-semibold mb-2 block">Scan File</Label>
                <div className="relative border-2 border-dashed border-border hover:border-primary/50 transition-colors rounded-xl p-6 text-center bg-accent/30 cursor-pointer">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {previewUrl ? (
                    <div className="space-y-3">
                      <img
                        src={previewUrl}
                        alt="Medical Scan Preview"
                        className="max-h-48 mx-auto rounded-lg object-contain shadow-md border border-border"
                      />
                      <p className="text-xs text-muted-foreground truncate">{selectedFile?.name}</p>
                      <p className="text-xs text-primary font-medium">Click to change file</p>
                    </div>
                  ) : (
                    <div className="space-y-2 py-4">
                      <Upload className="h-10 w-10 text-muted-foreground mx-auto" />
                      <p className="text-sm font-medium">Click or drag & drop medical scan image</p>
                      <p className="text-xs text-muted-foreground">Supports DICOM exports, PNG, JPEG (Max 15MB)</p>
                    </div>
                  )}
                </div>
              </div>

              <Button
                onClick={handleAnalyze}
                disabled={!selectedFile || isAnalyzing}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium py-2.5 shadow-md"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Running Computer Vision AI...
                  </>
                ) : (
                  <>
                    <Brain className="mr-2 h-4 w-4" />
                    Analyze Medical Scan
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: AI Results Display */}
        <div className="lg:col-span-7 space-y-6">
          {analysisResult ? (
            <div className="space-y-6 animate-in fade-in-50 duration-300">
              {/* Main Summary Header Card */}
              <Card className="border-border shadow-md overflow-hidden">
                <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 p-5 border-b border-border flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-foreground">{analysisResult.imageType} Assessment</h2>
                    <p className="text-xs text-muted-foreground">Region: {analysisResult.bodyRegion} • Quality: {analysisResult.quality}</p>
                  </div>
                  {getUrgencyBadge(analysisResult.urgency)}
                </div>

                <CardContent className="p-6 space-y-5">
                  {/* Confidence & Overall Assessment */}
                  <div className="flex items-start gap-4 p-4 rounded-xl bg-accent/40 border border-border">
                    <Activity className="h-6 w-6 text-primary shrink-0 mt-1" />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">Overall AI Assessment</span>
                        <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                          {analysisResult.confidenceScore}% Confidence
                        </Badge>
                      </div>
                      <p className="text-sm text-foreground/90 leading-relaxed">{analysisResult.overallAssessment}</p>
                    </div>
                  </div>

                  {/* Findings Breakdown */}
                  <div>
                    <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                      <Eye className="h-4 w-4 text-blue-500" />
                      Detailed Findings ({analysisResult.findings?.length || 0})
                    </h3>
                    <div className="space-y-2.5">
                      {analysisResult.findings?.map((finding, index) => (
                        <div
                          key={index}
                          className="p-3.5 rounded-lg border border-border bg-card/60 hover:bg-card transition-colors flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-primary">{finding.region}</span>
                              <span className="text-xs text-muted-foreground">• {finding.significance}</span>
                            </div>
                            <p className="text-sm font-medium text-foreground">{finding.description}</p>
                          </div>
                          {getSeverityBadge(finding.severity)}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  {analysisResult.recommendations?.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        AI Recommendations
                      </h3>
                      <ul className="space-y-1.5 pl-5 list-disc text-sm text-muted-foreground">
                        {analysisResult.recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Medical Disclaimer */}
                  <Alert className="bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200">
                    <ShieldAlert className="h-4 w-4 text-amber-500" />
                    <AlertDescription className="text-xs leading-relaxed">
                      {analysisResult.disclaimer}
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="border-border shadow-md border-dashed h-full min-h-[400px] flex items-center justify-center p-8 text-center bg-accent/10">
              <div className="max-w-md space-y-3">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-primary">
                  <Brain className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">No Image Analyzed Yet</h3>
                <p className="text-sm text-muted-foreground">
                  Select your medical scan type, upload an image file from the left panel, and click "Analyze Medical Scan" to see AI findings.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
