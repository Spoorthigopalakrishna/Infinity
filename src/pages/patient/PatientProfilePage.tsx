import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Edit2, Save, X, Calendar, User, Phone, MapPin, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import PatientDashboardLayout from '@/components/layout/PatientDashboardLayout';
import type { User } from '@/types';

/**
 * Patient Profile Page
 * Displays comprehensive patient profile with all required fields:
 * - Patient ID
 * - Full Name
 * - Age / Date of Birth
 * - Gender
 * - Contact Details
 * - Address
 * - Emergency Contact
 */
const PatientProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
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
    city: '',
    state: '',
    postalCode: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      console.log('Loading user data into profile:', user);
      
      // Use user data if available, otherwise use sample/demo data
      const sampleData = {
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-05-15',
        gender: 'male',
        phone: '+1-555-123-4567',
        email: 'john.doe@example.com',
        address: '123 Health Street',
        city: 'New York',
        state: 'NY',
        postalCode: '10001',
        emergencyContactName: 'Jane Doe',
        emergencyContactPhone: '+1-555-987-6543',
        emergencyContactRelation: 'Sister',
      };

      setFormData({
        firstName: user.firstName || sampleData.firstName,
        lastName: user.lastName || sampleData.lastName,
        dateOfBirth: user.dateOfBirth || sampleData.dateOfBirth,
        gender: user.gender || sampleData.gender,
        phone: user.phone || sampleData.phone,
        email: user.email || sampleData.email,
        address: user.address || sampleData.address,
        city: user.city || sampleData.city,
        state: user.state || sampleData.state,
        postalCode: user.postalCode || sampleData.postalCode,
        emergencyContactName: user.emergencyContactName || sampleData.emergencyContactName,
        emergencyContactPhone: user.emergencyContactPhone || sampleData.emergencyContactPhone,
        emergencyContactRelation: user.emergencyContactRelation || sampleData.emergencyContactRelation,
      });
    }
  }, [user]);

  const calculateAge = (dateOfBirth: string) => {
    if (!dateOfBirth) return '';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age.toString();
  };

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
      const age = parseInt(calculateAge(formData.dateOfBirth));
      if (isNaN(age) || age < 0 || age > 150) {
        newErrors.dateOfBirth = 'Please enter a valid date of birth';
      }
    }

    if (!formData.gender) {
      newErrors.gender = 'Gender is required';
    }

    if (formData.phone && !/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    } else if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.postalCode.trim()) {
      newErrors.postalCode = 'Postal code is required';
    }

    if (formData.emergencyContactPhone && !/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/.test(formData.emergencyContactPhone)) {
      newErrors.emergencyContactPhone = 'Please enter a valid phone number';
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
      const updatedUser: User = {
        ...user,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        email: formData.email,
        ...(user.role === 'patient' && {
          dateOfBirth: formData.dateOfBirth,
          gender: formData.gender,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
          emergencyContactName: formData.emergencyContactName,
          emergencyContactPhone: formData.emergencyContactPhone,
          emergencyContactRelation: formData.emergencyContactRelation,
        }),
      } as User;

      await new Promise((resolve) => setTimeout(resolve, 500));

      updateUser(updatedUser);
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
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        dateOfBirth: user.dateOfBirth || '',
        gender: user.gender || '',
        phone: user.phone || '',
        email: user.email || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        postalCode: user.postalCode || '',
        emergencyContactName: user.emergencyContactName || '',
        emergencyContactPhone: user.emergencyContactPhone || '',
        emergencyContactRelation: user.emergencyContactRelation || '',
      });
      setIsEditing(false);
      setErrors({});
    }
  };

  if (!user) {
    return (
      <PatientDashboardLayout>
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">No user data available</p>
        </div>
      </PatientDashboardLayout>
    );
  }

  return (
    <PatientDashboardLayout>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - Left Side (2/3 width on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Profile</h1>
              <p className="text-muted-foreground mt-1">Manage your personal and medical information</p>
            </div>
            {!isEditing && (
              <Button
                onClick={() => setIsEditing(true)}
                className="gap-2"
                variant="default"
              >
                <Edit2 className="h-4 w-4" />
                Edit Profile
              </Button>
            )}
          </div>

          {/* Info Alert - Show if profile is incomplete */}
          {!isEditing && (!formData.dateOfBirth || !formData.gender || !formData.address) && (
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">Complete Your Profile</p>
                <p className="text-xs text-muted-foreground mt-1">Please fill in your personal information, address, and emergency contact details for a complete medical profile.</p>
                <Button
                  onClick={() => setIsEditing(true)}
                  variant="ghost"
                  size="sm"
                  className="mt-2 h-auto px-0 py-0 text-blue-500 hover:text-blue-600"
                >
                  Get Started
                </Button>
              </div>
            </div>
          )}

          {/* Main Profile Card */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-2xl">Edit Profile</CardTitle>
              <CardDescription>Update your personal and medical information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">

              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Personal Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* First Name */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">First Name</label>
                    {isEditing ? (
                      <div>
                        <input
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          className={cn(
                            'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                            'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                            errors.firstName && 'border-destructive'
                          )}
                        />
                        {errors.firstName && <p className="text-xs text-destructive mt-1">{errors.firstName}</p>}
                      </div>
                    ) : (
                      <p className="text-foreground font-medium">{formData.firstName}</p>
                    )}
                  </div>

                  {/* Last Name */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Last Name</label>
                    {isEditing ? (
                      <div>
                        <input
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          className={cn(
                            'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                            'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                            errors.lastName && 'border-destructive'
                          )}
                        />
                        {errors.lastName && <p className="text-xs text-destructive mt-1">{errors.lastName}</p>}
                      </div>
                    ) : (
                      <p className="text-foreground font-medium">{formData.lastName}</p>
                    )}
                  </div>

                  {/* Date of Birth */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Date of Birth</label>
                    {isEditing ? (
                      <div>
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={formData.dateOfBirth}
                          onChange={handleInputChange}
                          className={cn(
                            'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                            'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                            errors.dateOfBirth && 'border-destructive'
                          )}
                        />
                        {errors.dateOfBirth && <p className="text-xs text-destructive mt-1">{errors.dateOfBirth}</p>}
                      </div>
                    ) : (
                      <p className="text-foreground font-medium">{formData.dateOfBirth}</p>
                    )}
                  </div>

                  {/* Age */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Age</label>
                    <p className="text-foreground">{calculateAge(formData.dateOfBirth) || 'N/A'} years</p>
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Gender</label>
                    {isEditing ? (
                      <div>
                        <select
                          name="gender"
                          value={formData.gender}
                          onChange={handleInputChange}
                          className={cn(
                            'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                            'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                            errors.gender && 'border-destructive'
                          )}
                        >
                          <option value="">Select Gender</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                          <option value="prefer-not-to-say">Prefer not to say</option>
                        </select>
                        {errors.gender && <p className="text-xs text-destructive mt-1">{errors.gender}</p>}
                      </div>
                    ) : (
                      <p className="text-foreground capitalize font-medium">{formData.gender}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Contact Details */}
              <div className="space-y-4 pt-4 border-t border-border">
                <h3 className="text-lg font-semibold text-foreground">Contact Details</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Email Address</label>
                    {isEditing ? (
                      <div>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className={cn(
                            'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                            'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                            errors.email && 'border-destructive'
                          )}
                        />
                        {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
                      </div>
                    ) : (
                      <p className="text-foreground font-medium">{formData.email}</p>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
                    {isEditing ? (
                      <div>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className={cn(
                            'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                            'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                            errors.phone && 'border-destructive'
                          )}
                        />
                        {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
                      </div>
                    ) : (
                      <p className="text-foreground font-medium">{formData.phone}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="space-y-4 pt-4 border-t border-border">
                <h3 className="text-lg font-semibold text-foreground">Address</h3>
                
                <div className="grid grid-cols-1 gap-4">
                  {/* Street Address */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Street Address</label>
                    {isEditing ? (
                      <div>
                        <input
                          type="text"
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          className={cn(
                            'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                            'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                            errors.address && 'border-destructive'
                          )}
                        />
                        {errors.address && <p className="text-xs text-destructive mt-1">{errors.address}</p>}
                      </div>
                    ) : (
                      <p className="text-foreground font-medium">{formData.address}</p>
                    )}
                  </div>

                  {/* City, State, Postal */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">City</label>
                      {isEditing ? (
                        <div>
                          <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleInputChange}
                            className={cn(
                              'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                              'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                              errors.city && 'border-destructive'
                            )}
                          />
                          {errors.city && <p className="text-xs text-destructive mt-1">{errors.city}</p>}
                        </div>
                      ) : (
                        <p className="text-foreground font-medium">{formData.city}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">State</label>
                      {isEditing ? (
                        <div>
                          <input
                            type="text"
                            name="state"
                            value={formData.state}
                            onChange={handleInputChange}
                            className={cn(
                              'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                              'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                              errors.state && 'border-destructive'
                            )}
                          />
                          {errors.state && <p className="text-xs text-destructive mt-1">{errors.state}</p>}
                        </div>
                      ) : (
                        <p className="text-foreground font-medium">{formData.state}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">Postal Code</label>
                      {isEditing ? (
                        <div>
                          <input
                            type="text"
                            name="postalCode"
                            value={formData.postalCode}
                            onChange={handleInputChange}
                            className={cn(
                              'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                              'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                              errors.postalCode && 'border-destructive'
                            )}
                          />
                          {errors.postalCode && <p className="text-xs text-destructive mt-1">{errors.postalCode}</p>}
                        </div>
                      ) : (
                        <p className="text-foreground font-medium">{formData.postalCode}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="space-y-4 pt-4 border-t border-border">
                <h3 className="text-lg font-semibold text-foreground">Emergency Contact</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Emergency Contact Name */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Full Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="emergencyContactName"
                        value={formData.emergencyContactName}
                        onChange={handleInputChange}
                        className={cn(
                          'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                          'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50'
                        )}
                      />
                    ) : (
                      <p className="text-foreground font-medium">{formData.emergencyContactName}</p>
                    )}
                  </div>

                  {/* Emergency Contact Phone */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Phone Number</label>
                    {isEditing ? (
                      <div>
                        <input
                          type="tel"
                          name="emergencyContactPhone"
                          value={formData.emergencyContactPhone}
                          onChange={handleInputChange}
                          className={cn(
                            'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                            'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                            errors.emergencyContactPhone && 'border-destructive'
                          )}
                        />
                        {errors.emergencyContactPhone && <p className="text-xs text-destructive mt-1">{errors.emergencyContactPhone}</p>}
                      </div>
                    ) : (
                      <p className="text-foreground font-medium">{formData.emergencyContactPhone}</p>
                    )}
                  </div>

                  {/* Emergency Contact Relation */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">Relationship</label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="emergencyContactRelation"
                        value={formData.emergencyContactRelation}
                        onChange={handleInputChange}
                        placeholder="e.g., Father, Mother, Spouse"
                        className={cn(
                          'w-full px-4 py-2 rounded-lg border-2 bg-background text-foreground',
                          'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50'
                        )}
                      />
                    ) : (
                      <p className="text-foreground font-medium">{formData.emergencyContactRelation}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              {isEditing && (
                <div className="flex gap-3 pt-6 border-t border-border">
                  <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="gap-2 flex-1"
                    variant="default"
                  >
                    {isSaving ? (
                      <>
                        <div className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={handleCancel}
                    disabled={isSaving}
                    variant="outline"
                    className="gap-2 flex-1"
                  >
                    <X className="h-4 w-4" />
                    Cancel
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Right Side (1/3 width on desktop) */}
        <div className="lg:col-span-1 space-y-4">
          {/* Patient ID Card */}
          <Card className="bg-primary/10 border border-primary/20">
            <CardHeader>
              <CardTitle className="text-base">Patient ID</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-primary">{user?.id}</p>
            </CardContent>
          </Card>

          {/* Full Name Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Full Name</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg font-semibold">{user?.firstName} {user?.lastName}</p>
            </CardContent>
          </Card>

          {/* Age & Gender - Grid */}
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Age</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">{calculateAge(formData.dateOfBirth) ? `${calculateAge(formData.dateOfBirth)} yrs` : '—'}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Gender</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold capitalize">{formData.gender || '—'}</p>
              </CardContent>
            </Card>
          </div>

          {/* Contact Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contact Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Email</p>
                <p className="text-sm text-foreground break-all">{user?.email}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Phone</p>
                <p className="text-sm text-foreground">{user?.phone || '—'}</p>
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contact Card */}
          {formData.emergencyContactName && (
            <Card className="bg-amber-500/10 border border-amber-500/20">
              <CardHeader>
                <CardTitle className="text-base text-amber-700 dark:text-amber-400">Emergency Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Name</p>
                  <p className="text-sm font-medium text-foreground">{formData.emergencyContactName}</p>
                </div>
                {formData.emergencyContactPhone && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Phone</p>
                    <p className="text-sm text-foreground">{formData.emergencyContactPhone}</p>
                  </div>
                )}
                {formData.emergencyContactRelation && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Relationship</p>
                    <p className="text-sm text-foreground capitalize">{formData.emergencyContactRelation}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PatientDashboardLayout>
  );
};

export default PatientProfilePage;
