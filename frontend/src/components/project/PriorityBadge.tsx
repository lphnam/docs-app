import { cn } from '@/lib/utils';
import type { TicketPriority } from '@/types';

const PRIORITY_CONFIG: Record<TicketPriority, { label: string; className: string }> = {
  low: { label: 'Low', className: 'text-slate-500' },
  medium: { label: 'Medium', className: 'text-blue-500' },
  high: { label: 'High', className: 'text-orange-500' },
  critical: { label: 'Critical', className: 'text-red-500 font-semibold' },
};

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const config = PRIORITY_CONFIG[priority];
  return <span className={cn('text-xs', config.className)}>{config.label}</span>;
}
