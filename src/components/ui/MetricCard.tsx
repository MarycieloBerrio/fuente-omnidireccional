import type { Status } from '../../types';
import { StatusBadge } from './StatusBadge';

interface Props {
  label: string;
  value: string | number;
  unit?: string;
  status?: Status;
  sublabel?: string;
}

export function MetricCard({ label, value, unit, status, sublabel }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
        {status && <StatusBadge status={status} />}
      </div>
      <div className="flex items-end gap-1.5">
        <span className="text-3xl font-bold text-gray-900 leading-none">{value}</span>
        {unit && <span className="text-sm text-gray-500 mb-0.5">{unit}</span>}
      </div>
      {sublabel && <p className="text-xs text-gray-400">{sublabel}</p>}
    </div>
  );
}
