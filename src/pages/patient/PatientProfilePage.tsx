import React, { useContext, useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, Edit2, X } from 'lucide-react';
import userService from '@/services/userService';
import type { User } from '@/types';

interface EditableProfile {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
}

const PatientProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [loadingConsents, setLoadingConsents] = useState(true);
  const [saving, setSaving] = useState(false);
  const [consentState, setConsentState] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editFormData, setEditFormData] = useState<EditableProfile>({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: 'other',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
  });

  // Defer early-loading return until after hooks are declared to preserve hook order

  // Initialize edit form when user data loads or edit mode is activated
  useEffect(() => {
    if (isEditingProfile) {
      setEditFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        dateOfBirth: user.dateOfBirth || '',
        gender: (user.gender as 'male' | 'female' | 'other') || 'other',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        postalCode: user.postalCode || '',
        emergencyContactName: user.emergencyContactName || '',
        emergencyContactPhone: user.emergencyContactPhone || '',
        emergencyContactRelation: user.emergencyContactRelation || '',
      });
    }
  }, [isEditingProfile, user]);

  const consentOptions: Array<{ id: string; label: string; description?: string; required?: boolean }> = [
    { id: 'treatment', label: 'Treatment Consent', description: 'Authorize providers to deliver medical treatment.', required: true },
    { id: 'data_sharing', label: 'Data Sharing Consent', description: 'Allow sharing of medical data with partner clinics.' },
    { id: 'privacy', label: 'Privacy Policy Agreement', description: 'I agree to the privacy policy and terms.', required: true },
  ];

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoadingConsents(true);
      try {
        const profile = await userService.getPatientProfile(user.id);
        const existing = profile?.consentForms || [];
        const map: Record<string, boolean> = {};
        consentOptions.forEach(opt => {
          map[opt.id] = existing.some(cf => cf.name === opt.label && !!cf.signedAt);
        });
        if (mounted) setConsentState(map);
      } catch (e) {
        if (mounted) setError('Failed to load consents');
      } finally {
        if (mounted) setLoadingConsents(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [user?.id]);

  // If user not available yet, show loading after hooks are registered
  if (!user) {
    return <div>Loading...</div>;
  }

  const toggle = (id: string) => {
    setConsentState(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleEditInputChange = (field: keyof EditableProfile, value: string) => {
    setEditFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveProfile = async () => {
    setError(null);
    setSuccessMessage(null);
    setSaving(true);
    
    try {
      // Update user in auth context
      const updatedUser: User = {
        ...user,
        firstName: editFormData.firstName,
        lastName: editFormData.lastName,
        dateOfBirth: editFormData.dateOfBirth,
        gender: editFormData.gender,
        phone: editFormData.phone,
        address: editFormData.address,
        city: editFormData.city,
        state: editFormData.state,
        postalCode: editFormData.postalCode,
        emergencyContactName: editFormData.emergencyContactName,
        emergencyContactPhone: editFormData.emergencyContactPhone,
        emergencyContactRelation: editFormData.emergencyContactRelation,
      };

      // Save to localStorage for persistence
      const storageKey = `profile_${user.email}`;
      localStorage.setItem(storageKey, JSON.stringify(editFormData));
      localStorage.setItem(`patient_profile_${user.id}`, JSON.stringify(editFormData));

      // Update the auth context with new user data
      updateUser(updatedUser);

      setSuccessMessage('Profile saved successfully!');
      setIsEditingProfile(false);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (e) {
      setError('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditingProfile(false);
    setError(null);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Personal Information */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Personal Information</CardTitle>
          {!isEditingProfile && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditingProfile(true)}
              className="gap-2"
            >
              <Edit2 className="h-4 w-4" />
              Edit
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditingProfile ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">First Name</label>
                  <Input
                    value={editFormData.firstName}
                    onChange={(e) => handleEditInputChange('firstName', e.target.value)}
                    placeholder="First Name"
                    className="input-medical"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Last Name</label>
                  <Input
                    value={editFormData.lastName}
                    onChange={(e) => handleEditInputChange('lastName', e.target.value)}
                    placeholder="Last Name"
                    className="input-medical"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Date of Birth</label>
                  <Input
                    type="date"
                    value={editFormData.dateOfBirth}
                    onChange={(e) => handleEditInputChange('dateOfBirth', e.target.value)}
                    className="input-medical"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Gender</label>
                  <select
                    value={editFormData.gender}
                    onChange={(e) => handleEditInputChange('gender', e.target.value)}
                    className="input-medical"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Email (Read-only)</label>
                <Input
                  value={user.email || ''}
                  disabled
                  className="input-medical bg-gray-100"
                />
              </div>

              {error && (
                <Alert className="border-destructive bg-destructive/5">
                  <AlertDescription className="text-destructive">{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="gap-2"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="gap-2"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Patient ID</p>
                <p className="text-base">{user.id || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Full Name</p>
                <p className="text-base">{user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Date of Birth</p>
                <p className="text-base">{user.dateOfBirth || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Gender</p>
                <p className="text-base capitalize">{user.gender || 'Not provided'}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Contact Information</CardTitle>
          {!isEditingProfile && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditingProfile(true)}
              className="gap-2"
            >
              <Edit2 className="h-4 w-4" />
              Edit
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditingProfile ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Phone</label>
                  <Input
                    type="tel"
                    value={editFormData.phone}
                    onChange={(e) => handleEditInputChange('phone', e.target.value)}
                    placeholder="Phone Number"
                    className="input-medical"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Email (Read-only)</label>
                  <Input
                    value={user.email || ''}
                    disabled
                    className="input-medical bg-gray-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Address</label>
                <Input
                  value={editFormData.address}
                  onChange={(e) => handleEditInputChange('address', e.target.value)}
                  placeholder="Address"
                  className="input-medical"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">City</label>
                  <Input
                    value={editFormData.city}
                    onChange={(e) => handleEditInputChange('city', e.target.value)}
                    placeholder="City"
                    className="input-medical"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">State</label>
                  <Input
                    value={editFormData.state}
                    onChange={(e) => handleEditInputChange('state', e.target.value)}
                    placeholder="State"
                    className="input-medical"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Postal Code</label>
                  <Input
                    value={editFormData.postalCode}
                    onChange={(e) => handleEditInputChange('postalCode', e.target.value)}
                    placeholder="Postal Code"
                    className="input-medical"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="gap-2"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="gap-2"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Email</p>
                <p className="text-base">{user.email || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Phone</p>
                <p className="text-base">{user.phone || 'Not provided'}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm font-medium text-gray-600">Address</p>
                <p className="text-base">{user.address || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">City</p>
                <p className="text-base">{user.city || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">State</p>
                <p className="text-base">{user.state || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Postal Code</p>
                <p className="text-base">{user.postalCode || 'Not provided'}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Emergency Contact */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Emergency Contact</CardTitle>
          {!isEditingProfile && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditingProfile(true)}
              className="gap-2"
            >
              <Edit2 className="h-4 w-4" />
              Edit
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditingProfile ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Emergency Contact Name</label>
                  <Input
                    value={editFormData.emergencyContactName}
                    onChange={(e) => handleEditInputChange('emergencyContactName', e.target.value)}
                    placeholder="Name"
                    className="input-medical"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">Relationship</label>
                  <Input
                    value={editFormData.emergencyContactRelation}
                    onChange={(e) => handleEditInputChange('emergencyContactRelation', e.target.value)}
                    placeholder="e.g., Spouse, Parent, Sibling"
                    className="input-medical"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Emergency Contact Phone</label>
                <Input
                  type="tel"
                  value={editFormData.emergencyContactPhone}
                  onChange={(e) => handleEditInputChange('emergencyContactPhone', e.target.value)}
                  placeholder="Phone Number"
                  className="input-medical"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="gap-2"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="gap-2"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Name</p>
                <p className="text-base">{user.emergencyContactName || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Phone</p>
                <p className="text-base">{user.emergencyContactPhone || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Relationship</p>
                <p className="text-base">{user.emergencyContactRelation || 'Not provided'}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Success Message */}
      {successMessage && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
        </Alert>
      )}

      {/* Consent Section */}
      <Card>
        <CardHeader>
          <CardTitle>Consent</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            {loadingConsents ? (
              <p className="text-sm text-muted-foreground">Loading consents...</p>
            ) : (
              consentOptions.map(opt => (
                <label key={opt.id} className="flex items-start gap-3">
                  <Checkbox
                    aria-label={opt.label}
                    checked={!!consentState[opt.id]}
                    onCheckedChange={() => toggle(opt.id)}
                    id={`consent_${opt.id}`}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{opt.label}</span>
                      {opt.required && <span className="text-xs text-red-600">*</span>}
                    </div>
                    {opt.description && <p className="text-sm text-gray-600">{opt.description}</p>}
                  </div>
                </label>
              ))
            )}
          </div>

          {error && !isEditingProfile && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex items-center gap-3">
            <Button onClick={handleSaveProfile} disabled={saving || loadingConsents || isEditingProfile}>
              {saving ? 'Saving...' : 'Save Consents'}
            </Button>
            <p className="text-sm text-gray-500">Required fields are marked with *</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientProfilePage;