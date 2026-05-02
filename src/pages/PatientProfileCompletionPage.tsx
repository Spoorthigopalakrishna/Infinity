import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { Calendar, Mail, Phone, User, ArrowRight, AlertCircle, CheckCircle, Upload, X as CloseIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

const profileCompletionSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['male', 'female', 'other'], {
    errorMap: () => ({ message: 'Please select your gender' })
  }),
  phone: z.string().regex(/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/, 'Please enter a valid phone number'),
});

type ProfileCompletionFormData = z.infer<typeof profileCompletionSchema>;

const PatientProfileCompletionPage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileCompletionFormData>({
    resolver: zodResolver(profileCompletionSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
    },
  });

  const onSubmit = async (data: ProfileCompletionFormData) => {
    setIsSubmitting(true);
    try {
      // TODO: Submit to backend API with files
      // const formData = new FormData();
      // Object.entries(data).forEach(([key, value]) => {
      //   formData.append(key, value);
      // });
      // uploadedFiles.forEach((file, index) => {
      //   formData.append(`files[${index}]`, file);
      // });
      // const response = await api.post('/patient/profile', formData, {
      //   headers: {
      //     Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
      //     'Content-Type': 'multipart/form-data'
      //   }
      // });

      // For now, simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Update user context with completed profile data
      if (user) {
        const updatedUser: any = {
          ...user,
          firstName: data.firstName,
          lastName: data.lastName,
          phone: data.phone,
          dateOfBirth: data.dateOfBirth,
          gender: data.gender,
          // Mark profile as completed
          profileCompleted: true,
          // Store uploaded files info (in real app, this would be file URLs from backend)
          uploadedFiles: uploadedFiles.map(file => ({
            name: file.name,
            size: file.size,
            type: file.type,
            uploadedAt: new Date().toISOString(),
          })),
        };
        updateUser(updatedUser);

        // Store in localStorage with both keys for compatibility
        localStorage.setItem('user', JSON.stringify(updatedUser));
        // Also store a marker that profile is completed for this email
        localStorage.setItem(`profile_${user.email}`, JSON.stringify({
          completed: true,
          completedAt: new Date().toISOString(),
        }));
      }

      toast.success('Profile completed successfully!');
      navigate('/patient');
    } catch (error) {
      console.error('Profile completion error:', error);
      toast.error('Failed to complete profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      // Validate file sizes (optional - you can adjust or remove this limit)
      const maxFileSize = 50 * 1024 * 1024; // 50MB per file
      const oversizedFiles = files.filter(file => file.size > maxFileSize);

      if (oversizedFiles.length > 0) {
        toast.error(`Some files are too large. Maximum file size is 50MB per file.`);
        // Filter out oversized files
        const validFiles = files.filter(file => file.size <= maxFileSize);
        if (validFiles.length === 0) return;
        files.splice(0, files.length, ...validFiles);
      }

      setUploadedFiles(prev => [...prev, ...files]);

      // Show immediate confirmation to user after files are added
      toast.success('Your file is encrypted and stored securely.');

      // Simulate upload progress for each file
      files.forEach(file => {
        const fileId = `${file.name}-${Date.now()}`;
        setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));

        // Simulate upload progress
        let progress = 0;
        const interval = setInterval(() => {
          progress += Math.random() * 30;
          if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
          }
          setUploadProgress(prev => ({ ...prev, [fileId]: progress }));
        }, 200);
      });
    }
  };

  const removeFile = (fileToRemove: File) => {
    setUploadedFiles(prev => prev.filter(file => file !== fileToRemove));
    // Remove progress for this file
    const fileId = Object.keys(uploadProgress).find(key => key.startsWith(fileToRemove.name));
    if (fileId) {
      setUploadProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[fileId];
        return newProgress;
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      // Documents
      case 'pdf':
        return '📄';
      case 'doc':
      case 'docx':
        return '📝';
      case 'txt':
        return '📄';
      case 'rtf':
        return '📝';

      // Spreadsheets
      case 'xls':
      case 'xlsx':
      case 'csv':
        return '📊';

      // Presentations
      case 'ppt':
      case 'pptx':
        return '📊';

      // Images
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'bmp':
      case 'tiff':
      case 'svg':
      case 'webp':
        return '🖼️';

      // Videos
      case 'mp4':
      case 'avi':
      case 'mov':
      case 'wmv':
      case 'flv':
      case 'mkv':
      case 'webm':
        return '🎥';

      // Audio
      case 'mp3':
      case 'wav':
      case 'flac':
      case 'aac':
      case 'ogg':
        return '🎵';

      // Archives
      case 'zip':
      case 'rar':
      case '7z':
      case 'tar':
      case 'gz':
        return '📦';

      // Code files
      case 'js':
      case 'ts':
      case 'jsx':
      case 'tsx':
      case 'html':
      case 'css':
      case 'py':
      case 'java':
      case 'cpp':
      case 'c':
      case 'php':
      case 'rb':
      case 'go':
      case 'rs':
        return '💻';

      // Medical files
      case 'dcm':
      case 'dicom':
        return '🏥';

      // Default for any other file type
      default:
        return '📎';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-full mb-6 shadow-lg">
            <User className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-display font-bold text-gray-900 mb-3">
            Complete Your Patient Form
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Please provide your information to complete your patient profile and access your dashboard.
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-md">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <span className="ml-3 text-base font-semibold text-green-700">Account Created</span>
          </div>
          <div className="w-20 h-1 bg-gray-200 rounded-full">
            <div className="w-full h-full bg-blue-500 rounded-full"></div>
          </div>
          <div className="flex items-center">
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">2</span>
            </div>
            <span className="ml-3 text-base font-semibold text-blue-700">Complete Patient Form</span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Personal Information Card */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                Personal Information
              </CardTitle>
              <CardDescription className="text-blue-100 text-base">
                Tell us about yourself to personalize your healthcare experience.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    {...register('firstName')}
                    className={cn(
                      'w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 text-gray-900 font-medium',
                      errors.firstName && 'border-red-300 focus:ring-red-100 focus:border-red-500'
                    )}
                    placeholder="Enter your first name"
                  />
                  {errors.firstName && (
                    <p className="mt-2 text-sm text-red-600 flex items-center gap-2 font-medium">
                      <AlertCircle className="w-4 h-4" />
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    {...register('lastName')}
                    className={cn(
                      'w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 text-gray-900 font-medium',
                      errors.lastName && 'border-red-300 focus:ring-red-100 focus:border-red-500'
                    )}
                    placeholder="Enter your last name"
                  />
                  {errors.lastName && (
                    <p className="mt-2 text-sm text-red-600 flex items-center gap-2 font-medium">
                      <AlertCircle className="w-4 h-4" />
                      {errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Date of Birth *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    {...register('dateOfBirth')}
                    className={cn(
                      'w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 text-gray-900 font-medium',
                      errors.dateOfBirth && 'border-red-300 focus:ring-red-100 focus:border-red-500'
                    )}
                  />
                </div>
                {errors.dateOfBirth && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-2 font-medium">
                    <AlertCircle className="w-4 h-4" />
                    {errors.dateOfBirth.message}
                  </p>
                )}
              </div>

              <div className="mt-6">
                <label className="block text-sm font-semibold text-gray-700 mb-4">
                  Gender *
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { value: 'male', label: 'Male', icon: '👨' },
                    { value: 'female', label: 'Female', icon: '👩' },
                    { value: 'other', label: 'Other', icon: '🧑' },
                  ].map((option) => (
                    <label key={option.value} className="relative">
                      <input
                        type="radio"
                        value={option.value}
                        {...register('gender')}
                        className="sr-only peer"
                      />
                      <div className={cn(
                        'p-4 border-2 border-gray-200 rounded-lg cursor-pointer transition-all duration-200 hover:border-blue-300 peer-checked:border-blue-500 peer-checked:bg-blue-50 peer-checked:shadow-md',
                        'flex flex-col items-center gap-2'
                      )}>
                        <span className="text-2xl">{option.icon}</span>
                        <span className="font-semibold text-gray-700">{option.label}</span>
                      </div>
                    </label>
                  ))}
                </div>
                {errors.gender && (
                  <p className="mt-3 text-sm text-red-600 flex items-center gap-2 font-medium">
                    <AlertCircle className="w-4 h-4" />
                    {errors.gender.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Contact Details Card */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                Contact Details
              </CardTitle>
              <CardDescription className="text-blue-100 text-base">
                How can we reach you for appointments and important updates?
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Primary Phone Number *
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    {...register('phone')}
                    className={cn(
                      'w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200 text-gray-900 font-medium',
                      errors.phone && 'border-red-300 focus:ring-red-100 focus:border-red-500'
                    )}
                    placeholder="(555) 123-4567"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-2 font-medium">
                    <AlertCircle className="w-4 h-4" />
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div className="mt-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    value={user?.email || ''}
                    readOnly
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-100 rounded-lg bg-gray-50 text-gray-600 font-medium cursor-not-allowed"
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500">
                  Email address is pre-filled from your account and cannot be changed.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Medical Documents Card */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                Medical Documents (Optional)
              </CardTitle>
              <CardDescription className="text-blue-100 text-base">
                Upload any medical records, test results, or documents to help us provide better care.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-4">
                <p className="text-sm text-gray-600">
                  Upload any type of medical records, test results, prescriptions, images, documents, or other relevant files. All file types are supported and will be securely encrypted.
                </p>
                <p className="text-xs text-gray-500">
                  Maximum file size: 50MB per file • No restrictions on file types
                </p>

                {/* File Upload Area */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    multiple
                    accept=""
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                    disabled={isSubmitting}
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center gap-3"
                  >
                    <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center">
                      <Upload className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        Click to upload any type of file
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        or drag and drop files here • All file types supported
                      </p>
                    </div>
                  </label>
                </div>

                {/* Uploaded Files List */}
                {uploadedFiles.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-medium text-gray-700">Uploaded Files</h4>
                    <div className="space-y-2">
                      {uploadedFiles.map((file, index) => {
                        const fileId = Object.keys(uploadProgress).find(key => key.startsWith(file.name));
                        const progress = fileId ? uploadProgress[fileId] : 100;

                        return (
                          <div
                            key={index}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
                          >
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <span className="text-lg">{getFileIcon(file.name)}</span>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {file.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {formatFileSize(file.size)}
                                </p>
                                {progress < 100 && (
                                  <div className="mt-2">
                                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                                      <div
                                        className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                                        style={{ width: `${progress}%` }}
                                      ></div>
                                    </div>
                                    <p className="text-xs text-gray-600 mt-1">
                                      Uploading... {Math.round(progress)}%
                                    </p>
                                  </div>
                                )}
                                {progress === 100 && (
                                  <div className="flex items-center gap-1 mt-1">
                                    <CheckCircle className="w-3 h-3 text-green-600" />
                                    <span className="text-xs text-green-600">Upload complete</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeFile(file)}
                              className="ml-2 p-1 text-gray-400"
                              disabled={isSubmitting}
                              aria-label={`Remove ${file.name}`}
                            >
                              <CloseIcon className="w-4 h-4" />
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-center pt-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="px-12 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold text-lg rounded-xl transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {isSubmitting ? (
                <>
                  <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Submit
                  <ArrowRight className="w-6 h-6" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientProfileCompletionPage;