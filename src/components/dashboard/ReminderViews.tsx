import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { addDays, differenceInCalendarDays, format, formatDistanceToNowStrict, isToday, parseISO } from 'date-fns';
import { AlertTriangle, CheckCircle2, Eye, Repeat } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import reminderService from '@/services/reminderService';
import type { Reminder } from '@/types';

const priorityMetadata = {
  low: { label: 'Low', ring: 'bg-emerald-500', bg: 'bg-emerald-500/15', text: 'text-emerald-700' },
  medium: { label: 'Medium', ring: 'bg-amber-500', bg: 'bg-amber-500/15', text: 'text-amber-700' },
  high: { label: 'High', ring: 'bg-destructive/90', bg: 'bg-destructive/15', text: 'text-destructive' },
  critical: { label: 'Critical', ring: 'bg-red-600', bg: 'bg-red-600/15', text: 'text-red-700' },
} as const;

const sectionTitles = {
  today: 'Today',
  next7: 'আগামী 7 days',
  later: 'Later',
} as const;

type ReminderGroupKey = keyof typeof sectionTitles;

type GroupedReminders = Record<ReminderGroupKey, Reminder[]>;

const groupReminders = (items: Reminder[]): GroupedReminders => {
  const groups: GroupedReminders = { today: [], next7: [], later: [] };
  const now = new Date();

  items.forEach((reminder) => {
    const dueDate = parseISO(reminder.dueDate);
    const dayDiff = differenceInCalendarDays(dueDate, now);

    if (isToday(dueDate)) {
      groups.today.push(reminder);
    } else if (dayDiff > 0 && dayDiff <= 7) {
      groups.next7.push(reminder);
    } else {
      groups.later.push(reminder);
    }
  });

  return groups;
};

const formatDueDate = (dateString: string) => {
  const date = parseISO(dateString);
  return `${format(date, 'MMM d, yyyy')} · ${formatDistanceToNowStrict(date, { addSuffix: true })}`;
};

const ReminderViews: React.FC<{ patientId?: string }> = ({ patientId }) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['reminders', patientId],
    queryFn: () => reminderService.getReminders(patientId),
    staleTime: 1000 * 60 * 5,
  });
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [activeDetailId, setActiveDetailId] = useState<string | null>(null);

  useEffect(() => {
    if (Array.isArray(data)) {
      setReminders(data);
    }
  }, [data]);

  const counts = useMemo(
    () => ({
      total: reminders.length,
      urgent: reminders.filter((reminder) => reminder.priority === 'critical' || reminder.priority === 'high').length,
    }),
    [reminders],
  );

  const groupedReminders = useMemo(() => groupReminders(reminders), [reminders]);

  const handleMarkCompleted = (id: string) => {
    setReminders((current) =>
      current.map((reminder) =>
        reminder.id === id ? { ...reminder, status: 'completed' } : reminder,
      ),
    );
  };

  const handleSnooze = (id: string) => {
    setReminders((current) =>
      current.map((reminder) => {
        if (reminder.id !== id) return reminder;

        return {
          ...reminder,
          dueDate: addDays(parseISO(reminder.dueDate), 3).toISOString(),
          status: 'snoozed',
        };
      }),
    );
  };

  const handleToggleDetails = (id: string) => {
    setActiveDetailId((current) => (current === id ? null : id));
  };

  return (
    <Card className="min-h-[420px]">
      <CardHeader className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg">Care Reminders</CardTitle>
            <p className="text-sm text-muted-foreground">
              Your upcoming follow-ups, medication reminders, and checkups.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <Badge variant="secondary">{counts.total} reminders</Badge>
            <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Urgent {counts.urgent}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="rounded-3xl border border-border bg-muted/20 p-5 animate-pulse h-28" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-3xl border border-destructive/20 bg-destructive/10 p-6 text-destructive">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5" />
              <div>
                <p className="font-semibold">Unable to load reminders</p>
                <p className="text-sm text-muted-foreground">Please refresh or check your network connection.</p>
              </div>
            </div>
          </div>
        ) : reminders.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card/80 p-8 text-center">
            <p className="text-lg font-semibold text-foreground">No upcoming reminders</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Once follow-up or care reminders are generated, they will appear here grouped by due date.
            </p>
          </div>
        ) : (
          Object.entries(groupedReminders).map(([groupKey, groupItems]) => {
            const key = groupKey as ReminderGroupKey;
            if (!groupItems.length) return null;

            return (
              <div key={key} className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      {sectionTitles[key]}
                    </h3>
                    <p className="text-xs text-muted-foreground">{groupItems.length} reminder{groupItems.length > 1 ? 's' : ''}</p>
                  </div>
                  <Badge variant="outline">{sectionTitles[key]}</Badge>
                </div>

                <div className="space-y-3">
                  {groupItems.map((reminder) => {
                    const priority = priorityMetadata[reminder.priority];
                    const isUrgent = reminder.priority === 'high' || reminder.priority === 'critical';
                    const isActiveDetail = activeDetailId === reminder.id;

                    return (
                      <div
                        key={reminder.id}
                        className={cn(
                          'rounded-3xl border p-4 transition-all',
                          isUrgent
                            ? 'border-destructive/30 bg-destructive/10 shadow-destructive/5'
                            : 'border-border bg-card hover:border-primary/30',
                        )}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {patientId ? reminder.type.replace('-', ' ').toUpperCase() : reminder.patientName}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-2 text-xs">
                              <Badge className="uppercase tracking-[0.2em]" variant="secondary">
                                {reminder.type.replace('-', ' ')}
                              </Badge>
                              <span className="rounded-full px-2 py-1 text-xs font-medium text-muted-foreground border border-border">
                                {priority.label}
                              </span>
                            </div>
                            <p className="mt-3 text-sm text-muted-foreground">{formatDueDate(reminder.dueDate)}</p>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={cn('inline-flex h-2.5 w-2.5 rounded-full', priority.ring)} />
                            <Badge
                              variant={
                                reminder.status === 'completed'
                                  ? 'default'
                                  : reminder.status === 'snoozed'
                                  ? 'secondary'
                                  : 'outline'
                              }
                            >
                              {reminder.status}
                            </Badge>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-sm leading-6 text-muted-foreground min-w-0">
                            {reminder.notes || 'No extra details available for this reminder.'}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <Button variant="ghost" size="sm" onClick={() => handleToggleDetails(reminder.id)}>
                              <Eye className="h-4 w-4" />
                              Details
                            </Button>
                            {reminder.status !== 'completed' && (
                              <>
                                <Button variant="secondary" size="sm" onClick={() => handleSnooze(reminder.id)}>
                                  <Repeat className="h-4 w-4" />
                                  Snooze
                                </Button>
                                <Button variant="default" size="sm" onClick={() => handleMarkCompleted(reminder.id)}>
                                  <CheckCircle2 className="h-4 w-4" />
                                  Complete
                                </Button>
                              </>
                            )}
                          </div>
                        </div>

                        {isActiveDetail && (
                          <div className="mt-4 rounded-2xl border border-border bg-muted/10 p-4 text-sm text-muted-foreground">
                            <div className="flex flex-col gap-2">
                              <div className="flex items-center gap-2">
                                <span className={cn('inline-flex h-2.5 w-2.5 rounded-full', priority.bg)} />
                                <span className={priority.text}>{priority.label} priority</span>
                              </div>
                              <p>
                                <span className="font-semibold text-foreground">Reminder type:</span> {reminder.type.replace('-', ' ')}
                              </p>
                              <p>
                                <span className="font-semibold text-foreground">Due date:</span> {format(parseISO(reminder.dueDate), 'EEEE, MMM d, yyyy')}
                              </p>
                              {reminder.visitId && (
                                <p>
                                  <span className="font-semibold text-foreground">Visit ID:</span> {reminder.visitId}
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};

export default ReminderViews;
