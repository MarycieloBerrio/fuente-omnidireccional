import type { HardwareDevice } from '../../types';
import { StatusBadge } from './StatusBadge';
import { Zap, Mic2, Gauge, Radio } from 'lucide-react';

const ICONS: Record<HardwareDevice['type'], React.ElementType> = {
  amplifier: Zap,
  audio_interface: Radio,
  calibrator: Gauge,
  microphone: Mic2,
};

interface Props {
  devices: HardwareDevice[];
}

export function HardwareStatus({ devices }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3">
      {devices.map((device) => {
        const Icon = ICONS[device.type];
        return (
          <div
            key={device.id}
            className="flex items-center gap-3 bg-white rounded-lg border border-gray-200 px-4 py-3"
          >
            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icon size={16} className="text-gray-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{device.name}</p>
              <p className="text-xs text-gray-400 capitalize">{device.type.replace('_', ' ')}</p>
            </div>
            <StatusBadge status={device.status} />
          </div>
        );
      })}
    </div>
  );
}
