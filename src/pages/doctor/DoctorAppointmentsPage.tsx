import React, { useEffect, useState } from 'react';
import { Stethoscope, Calendar, User, Clock, FileText, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
                    className={`glass-card rounded-xl p-5 cursor-pointer transition-all duration-300 hover:shadow-glow-sm hover:border-primary/40 ${selectedConsultation?.id === consultation.id
                        ? 'border-primary shadow-glow-sm ring-1 ring-primary/20'
                        : 'border-border/50'
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                          <User className="h-6 w-6 text-primary" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-semibold text-foreground text-lg">
                            {consultation.patient?.firstName} {consultation.patient?.lastName}
                          </h3>
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="h-4 w-4 text-primary/70" />
                              <span>{consultation.startTime} - {consultation.endTime}</span>
                            </div>
                            <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                            <span className="capitalize">{consultation.type}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span
                          className={`badge-status ${consultation.status === 'scheduled'
                              ? 'badge-scheduled'
                              : consultation.status === 'completed'
                                ? 'badge-completed'
                                : 'badge-cancelled'
                            }`}
                        >
                          {consultation.status}
                        </span>
                        <ChevronRight className={`h-5 w-5 transition-transform duration-300 ${selectedConsultation?.id === consultation.id ? 'translate-x-1 text-primary' : 'text-muted-foreground/50'
                          }`} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Consultation details */}
        <div className="glass-card rounded-xl p-6 h-fit border-primary/20 sticky top-6">
          {selectedConsultation ? (
            <div className="space-y-8">
              <div>
                <h3 className="font-display font-bold text-xl text-foreground mb-1">
                  Consultation Details
                </h3>
                <p className="text-sm text-muted-foreground">View and manage appointment info</p>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-secondary/50 flex items-center justify-center border border-border">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Patient</label>
                    <p className="text-foreground font-semibold text-lg">
                      {selectedConsultation.patient?.firstName} {selectedConsultation.patient?.lastName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-secondary/50 flex items-center justify-center border border-border">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Scheduled Time</label>
                    <p className="text-foreground font-medium">
                      {selectedConsultation.startTime} - {selectedConsultation.endTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-secondary/50 flex items-center justify-center border border-border">
                    <Stethoscope className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Status</label>
                    <span
                      className={`badge-status mt-1 ${selectedConsultation.status === 'scheduled'
                          ? 'badge-scheduled'
                          : selectedConsultation.status === 'completed'
                            ? 'badge-completed'
                            : 'badge-cancelled'
                        }`}
                    >
                      {selectedConsultation.status}
                    </span>
                  </div>
                </div>

                {selectedConsultation.notes && (
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-lg bg-secondary/50 flex items-center justify-center border border-border">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Notes</label>
                      <div className="p-3 bg-secondary/30 rounded-lg border border-border/50">
                        <p className="text-foreground text-sm leading-relaxed">{selectedConsultation.notes}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid gap-3 pt-4">
                <Button className="btn-primary w-full shadow-lg">
                  Update Status
                </Button>
                <Button variant="outline" className="w-full border-primary/20 hover:bg-primary/5 text-foreground">
                  Add Clinical Notes
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="h-16 w-16 bg-muted/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-border/50">
                <FileText className="h-8 w-8 text-muted-foreground/50" />
              </div>
              <p className="text-muted-foreground font-medium">Select a consultation to view detailed information</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorAppointmentsPage;
