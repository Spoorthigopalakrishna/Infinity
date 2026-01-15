import React, { useEffect, useState } from 'react';
import { Stethoscope, Calendar, User } from 'lucide-react';
import appointmentService from '@/services/appointmentService';
import type { Appointment } from '@/types';

const DoctorAppointmentsPage: React.FC = () => {
  const [consultations, setConsultations] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedConsultation, setSelectedConsultation] = useState<Appointment | null>(null);

  useEffect(() => {
    const fetchConsultations = async () => {
      try {
        const data = await appointmentService.getAppointments();
        setConsultations(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Failed to fetch consultations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchConsultations();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Consultations</h1>
        <p className="text-muted-foreground">Manage patient consultations and follow-ups</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Consultations list */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-24 rounded-lg bg-card border border-border animate-pulse" />
                ))}
              </div>
            ) : consultations.length === 0 ? (
              <div className="text-center py-12">
                <Stethoscope className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No consultations scheduled</p>
              </div>
            ) : (
              <div className="space-y-3">
                {consultations.map((consultation) => (
                  <div
                    key={consultation.id}
                    onClick={() => setSelectedConsultation(consultation)}
                    className={`bg-card border rounded-lg p-6 cursor-pointer hover:shadow-md transition-all ${
                      selectedConsultation?.id === consultation.id
                        ? 'border-primary shadow-md'
                        : 'border-border'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <h3 className="font-semibold text-foreground">
                          {consultation.patient?.firstName} {consultation.patient?.lastName}
                        </h3>
                        <span
                          className={`text-sm px-3 py-1 rounded-full capitalize font-medium ${
                            consultation.status === 'scheduled'
                              ? 'bg-blue-100 text-blue-700'
                              : consultation.status === 'completed'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {consultation.status}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>{consultation.startTime} - {consultation.endTime}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Consultation details */}
        <div className="bg-card border border-border rounded-lg p-6 h-fit">
          {selectedConsultation ? (
            <div className="space-y-6">
              <div>
                <h3 className="font-display font-semibold text-lg text-foreground mb-4">
                  Consultation Details
                </h3>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Patient</label>
                  <p className="text-foreground font-medium">
                    {selectedConsultation.patient?.firstName} {selectedConsultation.patient?.lastName}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <p className="text-foreground capitalize">{selectedConsultation.status}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Appointment Time</label>
                  <p className="text-foreground">{selectedConsultation.startTime} - {selectedConsultation.endTime}</p>
                </div>
                {selectedConsultation.notes && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Notes</label>
                    <p className="text-foreground text-sm">{selectedConsultation.notes}</p>
                  </div>
                )}
              </div>
              <div className="grid gap-3">
                <button className="w-full px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium">
                  Update Status
                </button>
                <button className="w-full px-4 py-2 rounded-lg border border-border text-foreground hover:bg-muted transition-colors font-medium">
                  Add Notes
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Select a consultation to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorAppointmentsPage;
