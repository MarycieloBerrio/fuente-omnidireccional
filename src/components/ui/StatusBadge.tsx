import type { Status } from '../../types';

interface Props {
  status: Status;
  label?: string;
}

const CONFIG: Record<Status, { bg: string; text: string; dot: string; defaultLabel: string }> = {
  ok: {
    bg: 'bg-green-50',
    text: 'text-green-700',
    dot: 'bg-green-500',
    defaultLabel: 'Cumple',
  },
  warn: {
    bg: 'bg-yellow-50',
    text: 'text-yellow-700',
    dot: 'bg-yellow-400',
    defaultLabel: 'Límite',
  },
  error: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    dot: 'bg-red-500',
    defaultLabel: 'Excede',
  },
};

export function StatusBadge({ status, label }: Props) {
  const { bg, text, dot, defaultLabel } = CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${bg} ${text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label ?? defaultLabel}
    </span>
  );
}
