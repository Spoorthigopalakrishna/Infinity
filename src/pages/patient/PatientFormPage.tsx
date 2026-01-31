import React from 'react';
import PatientInfoForm from '@/components/dashboard/PatientInfoForm';

/**
 * Patient Form Page
 * Dedicated page for patients to view and edit their information
 */
const PatientFormPage: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Patient Information</h1>
        <p className="text-muted-foreground mt-2">
          View and manage your complete patient information including personal details, medical history, and contact information.
        </p>
      </div>

      {/* Patient Information Form */}
      <PatientInfoForm showFullForm={true} />
    </div>
  );
};

export default PatientFormPage;
