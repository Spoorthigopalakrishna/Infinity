import React, { useState } from 'react';
import PatientProfileForm from '@/components/forms/PatientProfileForm';
import { PatientFormData } from '@/components/forms/PatientProfileForm';

/**
 * EXAMPLE 1: CREATE SCENARIO
 * Form for creating a new patient with no initial data
 */
export const CreatePatientExample = () => {
  const [message, setMessage] = useState('');

  const handleCreatePatient = async (data: PatientFormData) => {
    try {
      // Example API call
      const response = await fetch('/api/patients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const result = await response.json();
        setMessage(`Patient created successfully: ${result.id}`);
        console.log('Created patient:', result);
      } else {
        setMessage('Failed to create patient');
      }
    } catch (error) {
      setMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  return (
    <div>
      {message && (
        <div className="mb-4 p-4 bg-green-100 text-green-700 rounded">
          {message}
        </div>
      )}
      <PatientProfileForm onSubmit={handleCreatePatient} />
    </div>
  );
};

/**
 * EXAMPLE 2: UPDATE SCENARIO
 * Form for updating an existing patient with initial data
 */
export const UpdatePatientExample = ({ patientId }: { patientId: string }) => {
  const [initialData, setInitialData] = React.useState<PatientFormData | undefined>();
  const [isLoading, setIsLoading] = React.useState(true);
  const [message, setMessage] = useState('');

  // Fetch patient data on component mount
  React.useEffect(() => {
    const fetchPatient = async () => {
      try {
        const response = await fetch(`/api/patients/${patientId}`);
        if (response.ok) {
          const data = await response.json();
          setInitialData(data);
        }
      } catch (error) {
        console.error('Failed to fetch patient:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPatient();
  }, [patientId]);

  const handleUpdatePatient = async (data: PatientFormData) => {
    try {
      const response = await fetch(`/api/patients/${patientId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        const result = await response.json();
        setMessage('Patient updated successfully');
        console.log('Updated patient:', result);
      } else {
        setMessage('Failed to update patient');
      }
    } catch (error) {
      setMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  if (isLoading) {
    return <div className="text-center p-4">Loading patient data...</div>;
  }

  return (
    <div>
      {message && (
        <div className="mb-4 p-4 bg-green-100 text-green-700 rounded">
          {message}
        </div>
      )}
      <PatientProfileForm
        onSubmit={handleUpdatePatient}
        initialData={initialData}
        submitButtonLabel="Update Patient"
      />
    </div>
  );
};

/**
 * EXAMPLE 3: STANDALONE USAGE IN A PAGE
 * Can be integrated into a full page component
 */
export const PatientFormPage = ({ mode = 'create', patientId }: { mode?: 'create' | 'update'; patientId?: string }) => {
  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {mode === 'create' ? (
          <CreatePatientExample />
        ) : (
          <UpdatePatientExample patientId={patientId!} />
        )}
      </div>
    </div>
  );
};

export default PatientFormPage;
