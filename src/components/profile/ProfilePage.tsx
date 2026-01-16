import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Edit2, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { User } from '@/types';

/**
 * Generic Profile Page Component
 * Displays authenticated user profile fetched from /me API endpoint
 * Supports profile viewing and role-specific extensions
 */
const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [userData, setUserData] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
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
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load user data on mount
  useEffect(() => {
    if (user) {
      setUserData(user);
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
    setIsLoading(false);
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field if it exists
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

    if (!userData) return;

    setIsSaving(true);
    try {
      // In a real app, this would call an API endpoint to update the profile
      const updatedUser: User = {
        ...userData,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        ...(userData.role === 'patient' && {
          dateOfBirth: formData.dateOfBirth,
          gender: formData.gender,
          address: formData.address,
          medicalHistory: formData.medicalHistory,
        }),
      } as User;

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));

      updateUser(updatedUser);
      setUserData(updatedUser);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error('Failed to update profile');
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (userData) {
      setFormData({
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        dateOfBirth: (userData as any).dateOfBirth || '',
        gender: (userData as any).gender || '',
        phone: userData.phone || '',
        email: userData.email || '',
        address: (userData as any).address || '',
        medicalHistory: (userData as any).medicalHistory || '',
      });
    }
    setErrors({});
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!userData) {
    return (
      <Card className="border-destructive/50 bg-destructive/10">
        <CardHeader>
          <CardTitle>Profile Not Found</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Unable to load your profile. Please try logging in again.
          </p>
        </CardContent>
      </Card>
    );
  }

  const roleColors: Record<string, string> = {
    admin: 'bg-purple-100 text-purple-700 border-purple-200',
    doctor: 'bg-blue-100 text-blue-700 border-blue-200',
    patient: 'bg-green-100 text-green-700 border-green-200',
  };

  return (
    <div className="max-w-2xl">
      {/* Profile Header */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              {/* Avatar */}
              <div className="h-20 w-20 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <span className="text-2xl font-bold text-primary-foreground">
                  {userData.firstName?.[0]?.toUpperCase() || 'U'}
                </span>
              </div>

              {/* User Info */}
              <div>
                <CardTitle className="text-2xl">
                  {userData.firstName} {userData.lastName}
                </CardTitle>
                <CardDescription className="mt-1">{userData.email}</CardDescription>

                {/* Role Badge */}
                <div className="mt-3">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${roleColors[userData.role] || 'bg-gray-100'}`}>
                    {userData.role.charAt(0).toUpperCase() + userData.role.slice(1)}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Button */}
            {!isEditing && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="gap-2"
              >
                <Edit2 className="h-4 w-4" />
                Edit Profile
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Profile Details */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>
            {isEditing
              ? 'Update your profile details below'
              : 'View and manage your profile information'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-6">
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

            {/* Form Grid */}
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
                    />
                    {errors.firstName && <p className="text-sm text-red-500">{errors.firstName}</p>}
                  </>
                ) : (
                  <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                    {userData.firstName}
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
                    />
                    {errors.lastName && <p className="text-sm text-red-500">{errors.lastName}</p>}
                  </>
                ) : (
                  <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                    {userData.lastName}
                  </p>
                )}
              </div>
            </div>

            {/* Date of Birth and Gender */}
            {userData.role === 'patient' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              </div>
            )}

            {/* Email and Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                      placeholder="Email address"
                    />
                    {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
                  </>
                ) : (
                  <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                    {userData.email}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Phone Number
                </label>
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
                    />
                    {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
                  </>
                ) : (
                  <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                    {userData.phone || 'Not provided'}
                  </p>
                )}
              </div>
            </div>

            {/* Address */}
            {userData.role === 'patient' && (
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
                  />
                ) : (
                  <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                    {formData.address || 'Not provided'}
                  </p>
                )}
              </div>
            )}

            {/* Medical History */}
            {userData.role === 'patient' && (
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
                  />
                ) : (
                  <p className="px-3 py-2 rounded-lg bg-muted text-foreground">
                    {formData.medicalHistory || 'Not provided'}
                  </p>
                )}
              </div>
            )}

            {/* Account Info */}
            <div className="pt-4 border-t border-border space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">User ID</span>
                <span className="font-mono text-foreground">{userData.id}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Role</span>
                <span className="font-medium capitalize text-foreground">
                  {userData.role}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Member Since</span>
                <span className="text-foreground">
                  {new Date(userData.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex gap-3 mt-8 pt-6 border-t border-border">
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
    </div>
  );
};

export default ProfilePage;
