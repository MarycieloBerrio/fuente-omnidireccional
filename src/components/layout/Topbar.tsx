import { useEffect, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { Wifi, WifiOff } from 'lucide-react';

export function Topbar() {
  const { sessions, activeSessionId, hardware } = useAppStore();
  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const allHardwareOk = hardware.every((d) => d.status === 'ok');
  const anyHardwareError = hardware.some((d) => d.status === 'error');

  const hwStatus = anyHardwareError ? 'error' : allHardwareOk ? 'ok' : 'warn';
  const hwLabel = anyHardwareError ? 'Sin conexión' : allHardwareOk ? 'Conectado' : 'Advertencia';
  const hwColor =
    hwStatus === 'ok'
      ? 'text-green-600'
      : hwStatus === 'warn'
      ? 'text-yellow-600'
      : 'text-red-600';
  const dotColor =
    hwStatus === 'ok'
      ? 'bg-green-500'
      : hwStatus === 'warn'
      ? 'bg-yellow-400'
      : 'bg-red-500';

  const timeStr = time.toLocaleTimeString('es-CO', { hour12: false });
  const dateStr = time.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="fixed top-0 left-56 right-0 h-14 bg-white border-b border-gray-200 flex items-center px-6 z-30">
      {/* Recinto activo */}
      <div className="flex-1">
        <span className="text-xs text-gray-400 uppercase tracking-wide font-medium mr-2">Recinto:</span>
        <span className="text-sm font-semibold text-gray-900">
          {activeSession?.room ?? '—'}
        </span>
      </div>

      {/* Hardware status */}
      <div className={`flex items-center gap-2 mr-8 ${hwColor}`}>
        {hwStatus === 'ok' ? <Wifi size={15} /> : <WifiOff size={15} />}
        <span className="flex items-center gap-1.5 text-xs font-medium">
          <span className={`w-2 h-2 rounded-full inline-block ${dotColor}`} />
          {hwLabel}
        </span>
      </div>

      {/* Timestamp */}
      <div className="text-right">
        <p className="text-sm font-mono font-semibold text-gray-900">{timeStr}</p>
        <p className="text-xs text-gray-400">{dateStr}</p>
      </div>
    </header>
  );
}
