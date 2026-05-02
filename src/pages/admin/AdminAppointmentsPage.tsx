import React, { useEffect, useState } from 'react';
import { Stethoscope, Calendar, User, Clock, FileText, ChevronRight, UserCog } from 'lucide-react';
import { Button } from '@/components/ui/button';
import appointmentService from '@/services/appointmentService';
import type { Appointment } from '@/types';

const AdminAppointmentsPage: React.FC = () => {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const data = await appointmentService.getAppointments();
                setAppointments(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error('Failed to fetch appointments:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAppointments();
    }, []);

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="text-2xl font-display font-bold text-foreground">System Appointments</h1>
                <p className="text-muted-foreground">Monitor and oversee all scheduled appointments across the system</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Appointments list */}
                <div className="lg:col-span-2">
                    <div className="space-y-4">
                        {isLoading ? (
                            <div className="space-y-3">
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="h-24 rounded-lg bg-card border border-border animate-pulse" />
                                ))}
                            </div>
                        ) : appointments.length === 0 ? (
                            <div className="text-center py-12 bg-card rounded-xl border border-border/50">
                                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                                <p className="text-muted-foreground">No appointments found in the system</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {appointments.map((appointment) => (
                                    <div
                                        key={appointment.id}
                                        onClick={() => setSelectedAppointment(appointment)}
                                        className={`glass-card rounded-xl p-5 cursor-pointer transition-all duration-300 hover:shadow-glow-sm hover:border-primary/40 ${selectedAppointment?.id === appointment.id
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
                                                        {appointment.patient?.firstName} {appointment.patient?.lastName}
                                                    </h3>
                                                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                                        <div className="flex items-center gap-1.5">
                                                            <Calendar className="h-4 w-4 text-primary/70" />
                                                            <span>{appointment.date} @ {appointment.startTime}</span>
                                                        </div>
                                                        <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                                                        <div className="flex items-center gap-1.5 text-info">
                                                            <Stethoscope className="h-3.5 w-3.5" />
                                                            <span>Dr. {appointment.doctor?.lastName}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span
                                                    className={`badge-status ${appointment.status === 'scheduled'
                                                        ? 'badge-scheduled'
                                                        : appointment.status === 'completed'
                                                            ? 'badge-completed'
                                                            : 'badge-cancelled'
                                                        }`}
                                                >
                                                    {appointment.status}
                                                </span>
                                                <ChevronRight className={`h-5 w-5 transition-transform duration-300 ${selectedAppointment?.id === appointment.id ? 'translate-x-1 text-primary' : 'text-muted-foreground/50'
                                                    }`} />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Appointment details */}
                <div className="glass-card rounded-xl p-6 h-fit border-primary/20 sticky top-6 bg-card/80 backdrop-blur-md shadow-xl">
                    {selectedAppointment ? (
                        <div className="space-y-8">
                            <div className="pb-4 border-b border-border/50">
                                <h3 className="font-display font-bold text-xl text-foreground mb-1">
                                    Appointment Overview
                                </h3>
                                <p className="text-sm text-muted-foreground truncate">ID: {selectedAppointment.id}</p>
                            </div>

                            <div className="space-y-6">
                                <div className="flex items-start gap-4">
                                    <div className="h-10 w-10 rounded-lg bg-secondary/50 flex items-center justify-center border border-border">
                                        <User className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Patient</label>
                                        <p className="text-foreground font-semibold text-lg">
                                            {selectedAppointment.patient?.firstName} {selectedAppointment.patient?.lastName}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="h-10 w-10 rounded-lg bg-secondary/50 flex items-center justify-center border border-border">
                                        <UserCog className="h-5 w-5 text-info" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Assigned Doctor</label>
                                        <p className="text-foreground font-medium">
                                            Dr. {selectedAppointment.doctor?.firstName} {selectedAppointment.doctor?.lastName}
                                        </p>
                                        <p className="text-xs text-muted-foreground">{selectedAppointment.doctor?.specialization}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="h-10 w-10 rounded-lg bg-secondary/50 flex items-center justify-center border border-border">
                                        <Clock className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Date & Time</label>
                                        <p className="text-foreground font-medium">
                                            {selectedAppointment.date}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {selectedAppointment.startTime} - {selectedAppointment.endTime}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="h-10 w-10 rounded-lg bg-secondary/50 flex items-center justify-center border border-border">
                                        <Stethoscope className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Status & Type</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span
                                                className={`badge-status ${selectedAppointment.status === 'scheduled'
                                                    ? 'badge-scheduled'
                                                    : selectedAppointment.status === 'completed'
                                                        ? 'badge-completed'
                                                        : 'badge-cancelled'
                                                    }`}
                                            >
                                                {selectedAppointment.status}
                                            </span>
                                            <span className="text-xs capitalize px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border/50">
                                                {selectedAppointment.type}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {selectedAppointment.notes && (
                                    <div className="flex items-start gap-4">
                                        <div className="h-10 w-10 rounded-lg bg-secondary/50 flex items-center justify-center border border-border">
                                            <FileText className="h-5 w-5 text-primary" />
                                        </div>
                                        <div className="flex-1">
                                            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1 block">Consultation Notes</label>
                                            <div className="p-3 bg-secondary/30 rounded-lg border border-border/50">
                                                <p className="text-foreground text-sm leading-relaxed">{selectedAppointment.notes}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="grid gap-3 pt-4 border-t border-border/50">
                                <Button className="btn-primary w-full shadow-lg">
                                    Edit Appointment
                                </Button>
                                <Button variant="outline" className="w-full border-primary/20 hover:bg-destructive/5 hover:text-destructive hover:border-destructive/30 text-foreground transition-all">
                                    Cancel Appointment
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <div className="h-16 w-16 bg-muted/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-border/50 shadow-inner">
                                <Calendar className="h-8 w-8 text-muted-foreground/30" />
                            </div>
                            <h4 className="text-foreground font-semibold mb-2">No Appointment Selected</h4>
                            <p className="text-muted-foreground text-sm max-w-[200px] mx-auto">Select an appointment from the list to view its complete audit trail and details</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminAppointmentsPage;
