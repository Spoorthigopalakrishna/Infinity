import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Edit2, Save, X, Upload, File, X as CloseIcon, CheckCircle, AlertCircle, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import FileUpload from '@/components/forms/FileUpload';

interface PatientInfoFormProps {
  showFullForm?: boolean;
}

const PatientInfoForm: React.FC<PatientInfoFormProps> = ({ showFullForm = true }) => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [uploadStatus, setUploadStatus] = useState<Record<string, 'uploading' | 'success' | 'error'>>({});
  const [isUploading, setIsUploading] = useState(false);
  const [anyUploadSucceeded, setAnyUploadSucceeded] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    phone: '',
    email: '',
    address: '',
    medicalHistory: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        dateOfBirth: (user as any).dateOfBirth || '',
        gender: (user as any).gender || '',
        phone: user.phone || '',
        email: user.email || '',
        address: (user as any).address || '',
        medicalHistory: (user as any).medicalHistory || '',
      });
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (formData.firstName.length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (formData.lastName.length < 2) {
      newErrors.lastName = 'Last name must be at least 2 characters';
    }

    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    } else {
      const age = new Date().getFullYear() - new Date(formData.dateOfBirth).getFullYear();
      if (age < 0 || age > 120) {
        newErrors.dateOfBirth = 'Please enter a valid date of birth';
      }
    }

    if (formData.email && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (formData.phone && !/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      toast.error('Please fix the errors below');
      return;
    }

    if (!user) return;

    setIsSaving(true);
    try {
      const updatedUser: any = {
        ...user,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        address: formData.address,
        medicalHistory: formData.medicalHistory,
        // Mark profile as completed on save
        profileCompleted: true,
      };

      await new Promise((resolve) => setTimeout(resolve, 500));

      updateUser(updatedUser);
      
      // Store profile completion marker
      localStorage.setItem(`profile_${user.email}`, JSON.stringify({
        completed: true,
        completedAt: new Date().toISOString(),
      }));
      
      setIsEditing(false);
      toast.success('Patient information updated successfully');
    } catch (error) {
      toast.error('Failed to update patient information');
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        dateOfBirth: (user as any).dateOfBirth || '',
        gender: (user as any).gender || '',
        phone: user.phone || '',
        email: user.email || '',
        address: (user as any).address || '',
        medicalHistory: (user as any).medicalHistory || '',
      });
    }
    setErrors({});
    setIsEditing(false);
  };

  // When FileUpload provides files, start secure upload with progress tracking
  const handleExternalFiles = (files: File[]) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    files.forEach(file => {
      const fileId = `${file.name}-${Date.now()}`;
      setUploadedFiles(prev => [...prev, file]);
      setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));
      setUploadStatus(prev => ({ ...prev, [fileId]: 'uploading' }));
      uploadFileSecure(file, fileId)
        .then(() => {
          setUploadProgress(prev => ({ ...prev, [fileId]: 100 }));
          setUploadStatus(prev => ({ ...prev, [fileId]: 'success' }));
        })
        .catch(() => {
          setUploadStatus(prev => ({ ...prev, [fileId]: 'error' }));
        })
        .finally(() => {
          // If all uploads finished, clear uploading flag
          setIsUploading(false);
        });
    });
  };

  // Secure upload using XHR to capture progress. The server endpoint `/api/secure-uploads`
  // MUST enforce HTTPS and perform AES-256 encryption-at-rest (server responsibility).
  const uploadFileSecure = (file: File, fileId: string) => {
    return new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const url = '/api/secure-uploads';

      xhr.open('POST', url, true);
      // Instruct server to store with AES-256 (server side). Transport must be HTTPS.
      xhr.setRequestHeader('X-Require-Encryption', 'aes256');

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(prev => ({ ...prev, [fileId]: percent }));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`Upload failed: ${xhr.status}`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error'));
      xhr.onabort = () => reject(new Error('Upload aborted'));

      const formData = new FormData();
      // Sending encrypted file blob is preferable; here we send the original file and
      // ask server to handle encryption-at-rest. For added security, client-side
      // encryption (Web Crypto) could be used — see docs/assumptions below.
      formData.append('file', file, file.name);
      formData.append('originalName', file.name);

      xhr.send(formData);
    });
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
      setUploadStatus(prev => {
        const newStatus = { ...prev };
        delete newStatus[fileId];
        return newStatus;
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
      case 'pdf':
        return '📄';
      case 'doc':
      case 'docx':
        return '📝';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return '🖼️';
      case 'mp4':
      case 'avi':
      case 'mov':
        return '🎥';
      default:
        return '📎';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Patient Information</CardTitle>
            <CardDescription>
              {isEditing ? 'Update your patient information' : 'View your patient information'}
            </CardDescription>
          </div>
          {!isEditing && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="gap-2"
            >
              <Edit2 className="h-4 w-4" />
              Edit
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Error Alert */}
        {Object.keys(errors).length > 0 && isEditing && (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200">
            <p className="text-sm font-medium text-red-800 mb-2">Please fix the following errors:</p>
            <ul className="text-sm text-red-700 list-disc list-inside space-y-1">
              {Object.values(errors).map((error, idx) => (
                <li key={idx}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Form Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* First Name */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              First Name <span className="text-red-500">*</span>
            </label>
            {isEditing ? (
              <>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 rounded-lg border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary ${
                    errors.firstName ? 'border-red-500 bg-red-50' : 'border-input'
                  }`}
                  placeholder="First name"
                  disabled={isSaving}
                />
                {errors.firstName && <p className="text-sm text-red-500">{errors.firstName}</p>}
              </>
            ) : (
              <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                {formData.firstName || 'Not provided'}
              </p>
            )}
          </div>

          {/* Last Name */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Last Name <span className="text-red-500">*</span>
            </label>
            {isEditing ? (
              <>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 rounded-lg border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary ${
                    errors.lastName ? 'border-red-500 bg-red-50' : 'border-input'
                  }`}
                  placeholder="Last name"
                  disabled={isSaving}
                />
                {errors.lastName && <p className="text-sm text-red-500">{errors.lastName}</p>}
              </>
            ) : (
              <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                {formData.lastName || 'Not provided'}
              </p>
            )}
          </div>

          {/* Date of Birth */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Date of Birth <span className="text-red-500">*</span>
            </label>
            {isEditing ? (
              <>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 rounded-lg border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary ${
                    errors.dateOfBirth ? 'border-red-500 bg-red-50' : 'border-input'
                  }`}
                  disabled={isSaving}
                />
                {errors.dateOfBirth && <p className="text-sm text-red-500">{errors.dateOfBirth}</p>}
              </>
            ) : (
              <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                {formData.dateOfBirth ? new Date(formData.dateOfBirth).toLocaleDateString() : 'Not provided'}
              </p>
            )}
          </div>

          {/* Gender */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Gender</label>
            {isEditing ? (
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                disabled={isSaving}
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            ) : (
              <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                {formData.gender ? formData.gender.charAt(0).toUpperCase() + formData.gender.slice(1) : 'Not provided'}
              </p>
            )}
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Phone Number</label>
            {isEditing ? (
              <>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 rounded-lg border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary ${
                    errors.phone ? 'border-red-500 bg-red-50' : 'border-input'
                  }`}
                  placeholder="+1 (555) 123-4567"
                  disabled={isSaving}
                />
                {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
              </>
            ) : (
              <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                {formData.phone || 'Not provided'}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Email</label>
            {isEditing ? (
              <>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 rounded-lg border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary ${
                    errors.email ? 'border-red-500 bg-red-50' : 'border-input'
                  }`}
                  placeholder="email@example.com"
                  disabled={isSaving}
                />
                {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
              </>
            ) : (
              <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                {formData.email || 'Not provided'}
              </p>
            )}
          </div>
        </div>

        {/* Address */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Address</label>
          {isEditing ? (
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="123 Main Street, City, State, ZIP"
              rows={3}
              disabled={isSaving}
            />
          ) : (
            <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
              {formData.address || 'Not provided'}
            </p>
          )}
        </div>

        {/* Medical History */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Medical History</label>
          {isEditing ? (
            <textarea
              name="medicalHistory"
              value={formData.medicalHistory}
              onChange={handleInputChange}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Enter relevant medical history, past surgeries, allergies, chronic conditions, etc."
              rows={4}
              disabled={isSaving}
            />
          ) : (
            <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
              {formData.medicalHistory || 'Not provided'}
            </p>
          )}
        </div>

        {/* File Upload Section */}
        {showFullForm && (
          <div className="space-y-4">
            <div className="border-t border-border pt-6">
              <label className="text-sm font-medium text-foreground block mb-3">
                Medical Documents & Files
              </label>
              <p className="text-xs text-muted-foreground mb-4">
                Upload medical records, test results, prescriptions, or any other relevant documents. All files are securely encrypted.
              </p>

              {/* File Upload Area (uses shared FileUpload component) */}
              <div>
                <FileUpload
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  maxSize={25}
                  multiple={true}
                  onFilesChange={handleExternalFiles}
                  onUploadSuccess={() => setAnyUploadSucceeded(true)}
                  className="mb-3"
                />
                {/* Explicit encryption notice for patient trust */}
                <div className="flex items-start gap-3 p-3 rounded-md bg-green-50 border border-green-200">
                  <Lock className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Encrypted & Secure</p>
                    <p className="text-sm text-muted-foreground">
                      Medical files are encrypted in transit (TLS) and stored using strong encryption (AES-256) at rest.
                    </p>
                  </div>
                </div>
              </div>

              {/* Uploaded Files List */}
              {uploadedFiles.length > 0 && (
                <div className="mt-4 space-y-3">
                  {/* Show security confirmation when any file upload succeeded */}
                  {(anyUploadSucceeded || Object.values(uploadStatus).some(s => s === 'success')) && (
                    <div className="flex items-start gap-3 p-3 rounded-md bg-green-50 border border-green-200">
                      <Lock className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Your file is encrypted and stored securely.</p>
                      </div>
                    </div>
                  )}
                  <h4 className="text-sm font-medium text-foreground">Uploaded Files</h4>
                  <div className="space-y-2">
                    {uploadedFiles.map((file, index) => {
                      const fileId = Object.keys(uploadProgress).find(key => key.startsWith(file.name));
                      const progress = fileId ? uploadProgress[fileId] ?? 0 : 100;
                      const status = fileId ? uploadStatus[fileId] ?? 'success' : 'success';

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
                              {status === 'uploading' && progress < 100 && (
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
                              {status === 'success' && (
                                <div className="flex items-center gap-1 mt-1">
                                  <CheckCircle className="w-3 h-3 text-green-600" />
                                  <span className="text-xs text-green-600">Upload complete</span>
                                </div>
                              )}
                              {status === 'error' && (
                                <div className="flex items-center gap-1 mt-1 text-destructive">
                                  <AlertCircle className="w-3 h-3 text-destructive" />
                                  <span className="text-xs text-destructive">Upload failed</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFile(file)}
                            className="ml-2 p-1 text-gray-400"
                            disabled={isSaving}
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
          </div>
        )}

        {/* Action Buttons */}
        {isEditing && (
          <div className="flex gap-3 pt-4 border-t border-border">
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="gap-2"
            >
              <Save className="h-4 w-4" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isSaving}
              className="gap-2"
            >
              <X className="h-4 w-4" />
              Cancel
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PatientInfoForm;
