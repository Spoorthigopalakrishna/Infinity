import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { addDays, differenceInCalendarDays, format, formatDistanceToNowStrict, isToday, parseISO } from 'date-fns';
import { AlertTriangle, CheckCircle2, Eye, Filter, Repeat, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
    overdue: 'Overdue',
    today: 'Today',
    next7: 'Next 7 Days',
    later: 'Later',
    completed: 'Completed / Snoozed'
} as const;

type ReminderGroupKey = keyof typeof sectionTitles;
type GroupedReminders = Record<ReminderGroupKey, Reminder[]>;

const groupReminders = (items: Reminder[]): GroupedReminders => {
    const groups: GroupedReminders = { overdue: [], today: [], next7: [], later: [], completed: [] };
    const now = new Date();

    items.forEach((reminder) => {
        if (reminder.status === 'completed' || reminder.status === 'snoozed') {
            groups.completed.push(reminder);
            return;
        }

        const dueDate = parseISO(reminder.dueDate);
        const dayDiff = differenceInCalendarDays(dueDate, now);

        if (dueDate < now && !isToday(dueDate)) {
            groups.overdue.push(reminder);
        } else if (isToday(dueDate)) {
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

const RemindersManagementPage: React.FC = () => {
    const { user } = useAuth();
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['reminders', 'all'],
        queryFn: () => reminderService.getReminders(undefined), // Get all accessible reminders
        staleTime: 1000 * 60 * 5,
    });

    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [activeDetailId, setActiveDetailId] = useState<string | null>(null);

    // Filter States
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState<string>('all');
    const [filterStatus, setFilterStatus] = useState<string>('active');

    useEffect(() => {
        if (Array.isArray(data)) {
            setReminders(data);
        }
    }, [data]);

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

    // Advanced Filtering
    const filteredReminders = useMemo(() => {
        return reminders.filter((reminder) => {
            // Search
            const matchesSearch =
                reminder.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                reminder.type.toLowerCase().includes(searchQuery.toLowerCase());

            if (!matchesSearch && searchQuery) return false;

            // Type Filter
            if (filterType !== 'all' && reminder.type !== filterType) return false;

            // Status Filter
            if (filterStatus === 'active') {
                if (reminder.status === 'completed' || reminder.status === 'snoozed') return false;
            } else if (filterStatus === 'completed') {
                if (reminder.status !== 'completed' && reminder.status !== 'snoozed') return false;
            } else if (filterStatus === 'urgent') {
                if (reminder.priority !== 'high' && reminder.priority !== 'critical') return false;
                if (reminder.status === 'completed') return false;
            }

            return true;
        });
    }, [reminders, searchQuery, filterType, filterStatus]);

    const counts = useMemo(
        () => ({
            total: reminders.length,
            urgent: reminders.filter((reminder) => (reminder.priority === 'critical' || reminder.priority === 'high') && reminder.status !== 'completed').length,
        }),
        [reminders],
    );

    const groupedReminders = useMemo(() => groupReminders(filteredReminders), [filteredReminders]);

    return (
        <div className="space-y-6 sm:space-y-8 animate-fade-in pb-10">
            <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-display font-bold text-foreground">Reminders & Follow-ups</h1>
                    <p className="text-muted-foreground mt-1">Manage and track patient care reminders</p>
                </div>
                <div className="flex gap-3">
                    <Badge variant="secondary" className="px-3 py-1.5 text-sm">
                        {counts.total} Total
                    </Badge>
                    <Badge variant="destructive" className="px-3 py-1.5 text-sm">
                        {counts.urgent} Urgent
                    </Badge>
                </div>
            </div>

            <Card className="border-border">
                <CardContent className="p-4 sm:p-6">
                    <div className="grid gap-4 md:grid-cols-4">
                        <div className="md:col-span-2 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by patient name or reminder type..."
                                className="pl-9"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div>
                            <Select value={filterType} onValueChange={setFilterType}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Reminder Type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="follow-up">Follow-up</SelectItem>
                                    <SelectItem value="medication">Medication</SelectItem>
                                    <SelectItem value="test-result">Test Results</SelectItem>
                                    <SelectItem value="checkup">Annual Checkup</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Select value={filterStatus} onValueChange={setFilterStatus}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Statuses</SelectItem>
                                    <SelectItem value="active">Active Only</SelectItem>
                                    <SelectItem value="urgent">Urgent</SelectItem>
                                    <SelectItem value="completed">Completed/Snoozed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="space-y-8">
                {isLoading ? (
                    <div className="space-y-4">
                        {[...Array(4)].map((_, index) => (
                            <div key={index} className="rounded-xl border border-border bg-muted/20 p-6 animate-pulse h-32" />
                        ))}
                    </div>
                ) : isError ? (
                    <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-6 text-destructive flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="h-6 w-6" />
                            <div>
                                <p className="font-semibold text-lg">Unable to load reminders</p>
                                <p className="text-sm opacity-90 mt-1">Please try again or check your network connection.</p>
                            </div>
                        </div>
                        <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10" onClick={() => refetch()}>
                            Try Again
                        </Button>
                    </div>
                ) : filteredReminders.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border bg-card/50 p-12 text-center">
                        <div className="mx-auto h-16 w-16 bg-primary/10 text-primary flex items-center justify-center rounded-full mb-4">
                            <Filter className="h-8 w-8" />
                        </div>
                        <p className="text-xl font-semibold text-foreground">No reminders found</p>
                        <p className="mt-2 text-muted-foreground max-w-sm mx-auto">
                            We couldn't find any reminders matching your current filters. Try adjusting your search criteria.
                        </p>
                        {(searchQuery || filterType !== 'all' || filterStatus !== 'active') && (
                            <Button
                                variant="outline"
                                className="mt-6"
                                onClick={() => {
                                    setSearchQuery('');
                                    setFilterType('all');
                                    setFilterStatus('active');
                                }}
                            >
                                Clear all filters
                            </Button>
                        )}
                    </div>
                ) : (
                    (Object.entries(groupedReminders) as [ReminderGroupKey, Reminder[]][]).map(([key, groupItems]) => {
                        if (!groupItems.length) return null;

                        return (
                            <div key={key} className="space-y-4">
                                <div className="flex items-center gap-3 border-b border-border pb-2">
                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                        {sectionTitles[key]}
                                        <Badge variant="secondary" className="font-mono text-xs rounded-full p-0 h-5 w-5 flex items-center justify-center">
                                            {groupItems.length}
                                        </Badge>
                                    </h3>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    {groupItems.map((reminder) => {
                                        const priority = priorityMetadata[reminder.priority];
                                        const isUrgent = reminder.priority === 'high' || reminder.priority === 'critical';
                                        const isActiveDetail = activeDetailId === reminder.id;

                                        return (
                                            <Card
                                                key={reminder.id}
                                                className={cn(
                                                    'transition-all overflow-hidden relative',
                                                    isUrgent && key !== 'completed'
                                                        ? 'border-destructive/40 shadow-sm shadow-destructive/10'
                                                        : 'hover:border-primary/30',
                                                    key === 'completed' && 'opacity-70 grayscale-[0.5]'
                                                )}
                                            >
                                                {isUrgent && key !== 'completed' && (
                                                    <div className="absolute top-0 left-0 w-1 h-full bg-destructive" />
                                                )}
                                                <CardHeader className="p-4 pb-2">
                                                    <div className="flex justify-between items-start gap-4">
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-foreground truncate" title={reminder.patientName}>
                                                                {reminder.patientName || 'Unknown Patient'}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground mt-0.5">{formatDueDate(reminder.dueDate)}</p>
                                                        </div>
                                                        <Badge variant={key === 'completed' ? 'secondary' : 'outline'} className="capitalize shrink-0">
                                                            {reminder.status}
                                                        </Badge>
                                                    </div>
                                                </CardHeader>

                                                <CardContent className="p-4 pt-2">
                                                    <div className="flex flex-wrap items-center gap-2 mb-3">
                                                        <Badge variant="secondary" className="capitalize text-xs">
                                                            {reminder.type.replace('-', ' ')}
                                                        </Badge>
                                                        <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-md">
                                                            <span className={cn('inline-block h-2 w-2 rounded-full', priority.ring)} />
                                                            {priority.label}
                                                        </span>
                                                    </div>

                                                    <p className="text-sm text-foreground/80 line-clamp-2 min-h-[2.5rem]">
                                                        {reminder.notes || 'No description provided.'}
                                                    </p>

                                                    {isActiveDetail && (
                                                        <div className="mt-4 pt-4 border-t border-border space-y-2 text-sm">
                                                            <div className="flex justify-between">
                                                                <span className="text-muted-foreground">Status:</span>
                                                                <span className="font-medium text-foreground capitalize">{reminder.status}</span>
                                                            </div>
                                                            {reminder.visitId && (
                                                                <div className="flex justify-between">
                                                                    <span className="text-muted-foreground">Visit Ref:</span>
                                                                    <span className="font-mono text-xs">{reminder.visitId}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                    <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-border/50">
                                                        <Button variant="ghost" size="sm" className="h-8 px-2 text-muted-foreground hover:text-foreground" onClick={() => handleToggleDetails(reminder.id)}>
                                                            <Eye className="h-4 w-4 mr-1.5" />
                                                            <span className="text-xs">Details</span>
                                                        </Button>

                                                        <div className="flex items-center gap-1">
                                                            {reminder.status !== 'completed' && reminder.status !== 'snoozed' && (
                                                                <>
                                                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary" onClick={() => handleSnooze(reminder.id)} title="Snooze for 3 days">
                                                                        <Repeat className="h-4 w-4" />
                                                                    </Button>
                                                                    <Button variant="default" size="sm" className="h-8 w-8 p-0" onClick={() => handleMarkCompleted(reminder.id)} title="Mark as Completed">
                                                                        <CheckCircle2 className="h-4 w-4" />
                                                                    </Button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default RemindersManagementPage;
