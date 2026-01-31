import React from 'react';
import { Clock, Zap, CheckCircle2, XCircle, Trash2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { QueueItem } from '@/hooks/useQueueWebSocket';

interface QueueItemCardProps {
  item: QueueItem;
  onRemove?: (id: string) => void;
  onStatusChange?: (id: string, status: string) => void;
  isLoading?: boolean;
}

const statusConfig = {
  waiting: {
    bgColor: 'bg-gradient-to-br from-card/50 to-amber-500/5',
    borderColor: 'border-amber-500/30',
    badgeColor: 'bg-amber-500/20 text-amber-300',
    dotColor: 'bg-amber-400',
    icon: Clock,
    label: 'Waiting',
  },
  in_progress: {
    bgColor: 'bg-gradient-to-br from-card/50 to-primary/5',
    borderColor: 'border-primary/30',
    badgeColor: 'bg-primary/20 text-primary',
    dotColor: 'bg-primary',
    icon: Zap,
    label: 'In Progress',
  },
  completed: {
    bgColor: 'bg-gradient-to-br from-card/50 to-emerald-500/5',
    borderColor: 'border-emerald-500/30',
    badgeColor: 'bg-emerald-500/20 text-emerald-300',
    dotColor: 'bg-emerald-400',
    icon: CheckCircle2,
    label: 'Completed',
  },
  cancelled: {
    bgColor: 'bg-gradient-to-br from-card/50 to-red-500/5',
    borderColor: 'border-red-500/30',
    badgeColor: 'bg-red-500/20 text-red-300',
    dotColor: 'bg-red-400',
    icon: XCircle,
    label: 'Cancelled',
  },
};

const QueueItemCard: React.FC<QueueItemCardProps> = ({ item, onRemove, onStatusChange, isLoading }) => {
  const config = statusConfig[item.status] || statusConfig.waiting;
  const StatusIcon = config.icon;

  const getNextAction = () => {
    switch (item.status) {
      case 'waiting':
        return { label: 'Start', status: 'in_progress' };
      case 'in_progress':
        return { label: 'Complete', status: 'completed' };
      default:
        return null;
    }
  };

  const nextAction = getNextAction();

  return (
    <Card className={`${config.bgColor} border ${config.borderColor} hover:border-primary/50 transition-all hover:shadow-lg overflow-hidden`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          {/* Left Section: Position + Details */}
          <div className="flex items-start gap-4 flex-1 min-w-0">
            {/* Position Badge */}
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center h-14 w-14 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 shadow-lg">
                <span className="text-lg font-bold text-primary">#{item.position}</span>
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0 py-1">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-base font-semibold text-foreground truncate">{item.name}</h3>
                <div className="flex-shrink-0 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-primary/10 border border-primary/20">
                  <div className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`}></div>
                  <span className={config.badgeColor}>{config.label}</span>
                </div>
              </div>

              {/* Info Grid */}
              <div className="text-xs text-muted-foreground space-y-1">
                {item.phoneNumber && (
                  <p><span className="text-foreground/70 font-medium">Phone:</span> {item.phoneNumber}</p>
                )}
                {item.reason && (
                  <p><span className="text-foreground/70 font-medium">Reason:</span> {item.reason}</p>
                )}
                {item.timestamp && (
                  <p><span className="text-foreground/70 font-medium">Added:</span> {new Date(item.timestamp).toLocaleTimeString()}</p>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex-shrink-0 flex items-center gap-2">
            {nextAction && onStatusChange && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onStatusChange(item.id, nextAction.status)}
                disabled={isLoading}
                className="bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 gap-1.5"
              >
                {nextAction.label}
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
            {onRemove && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemove(item.id)}
                disabled={isLoading}
                className="text-red-400/70 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 border border-transparent"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default QueueItemCard;
