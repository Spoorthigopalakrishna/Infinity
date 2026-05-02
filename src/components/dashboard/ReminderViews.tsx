import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { differenceInCalendarDays, format, isToday, parseISO } from 'date-fns';
import { AlertTriangle, Bell, Calendar, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import reminderService from '@/services/reminderService';
import type { Reminder } from '@/types';

const statusColorMap = {
  upcoming: 'bg-primary/10 text-primary border-primary/20',
  'due-today': 'bg-warning/10 text-warning border-warning/20',
  overdue: 'bg-destructive/10 text-destructive border-destructive/20',
  completed: 'bg-success/10 text-success border-success/20',
  snoozed: 'bg-muted text-muted-foreground border-border',
} as const;

type ExStatus = keyof typeof statusColorMap;

const getStatusForReminder = (reminder: Reminder): ExStatus => {
  if (reminder.status === 'completed' || reminder.status === 'snoozed') {
    return reminder.status;
  }
  const dueDate = parseISO(reminder.dueDate);
  const now = new Date();

  if (isToday(dueDate)) {
    return 'due-today';
  } else if (dueDate < now) {
    return 'overdue';
  }
  return 'upcoming';
};

const ReminderViews: React.FC<{ patientId?: string }> = ({ patientId }) => {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['reminders', patientId],
    queryFn: () => reminderService.getReminders(patientId),
    staleTime: 1000 * 60 * 5,
  });

  const [reminders, setReminders] = useState<Reminder[]>([]);

  useEffect(() => {
    if (Array.isArray(data)) {
      // Sort to show overdue / due-today first, then upcoming.
      const activeReminders = data.filter(r => r.status !== 'completed' && r.status !== 'snoozed');
      activeReminders.sort((a, b) => parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime());

      // Keep only top 4 for dashboard preview
      setReminders(activeReminders.slice(0, 4));
    }
  }, [data]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="space-y-1">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Upcoming Reminders
          </CardTitle>
        </div>
        <Button variant="ghost" size="sm" className="hidden sm:flex" onClick={() => navigate('/doctor/reminders')}>
          View All <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col pt-4">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="rounded-xl border border-border bg-muted/20 p-3 animate-pulse h-16" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-destructive flex items-center gap-3">
            <AlertTriangle className="h-5 w-5" />
            <p className="text-sm font-medium">Failed to load reminders</p>
          </div>
        ) : reminders.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-muted/10 rounded-xl border border-dashed border-border">
            <Bell className="h-8 w-8 text-muted-foreground mb-3 opacity-50" />
            <p className="text-sm font-medium text-foreground">No upcoming reminders</p>
            <p className="text-xs text-muted-foreground mt-1">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reminders.map((reminder) => {
              const statusKey = getStatusForReminder(reminder);
              const statusDisplay = statusKey === 'due-today' ? 'Due Today' : statusKey.charAt(0).toUpperCase() + statusKey.slice(1);
              const colorClasses = statusColorMap[statusKey] || statusColorMap.upcoming;

              return (
                <div
                  key={reminder.id}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 hover:border-primary/20 transition-all shadow-sm"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className={cn("shrink-0 h-10 w-10 rounded-full flex items-center justify-center", colorClasses.replace('border-', 'ring-1 ring-'))}>
                      <Calendar className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 pr-4">
                      <p className="text-sm font-medium text-foreground truncate">
                        <span className="font-semibold">{reminder.patientName || 'Patient'}</span>
                        <span className="text-muted-foreground mx-1.5">•</span>
                        {reminder.type.replace('-', ' ')}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 flex items-center">
                        {statusKey === 'due-today' || statusKey === 'overdue'
                          ? <span className={cn('font-medium mr-1', statusKey === 'overdue' ? 'text-destructive' : 'text-warning')}>{statusDisplay}</span>
                          : <span className="mr-1">{format(parseISO(reminder.dueDate), 'MMM d, yyyy')}</span>}
                      </p>
                    </div>
                  </div>

                  <Badge variant="outline" className={cn("shrink-0 w-fit text-[10px] uppercase font-bold tracking-wider", colorClasses)}>
                    {statusKey === 'due-today' ? 'Today' : statusKey}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}

        <Button variant="outline" className="w-full mt-4 sm:hidden" onClick={() => navigate('/doctor/reminders')}>
          View All Reminders
        </Button>
      </CardContent>
    </Card>
  );
};

export default ReminderViews;
