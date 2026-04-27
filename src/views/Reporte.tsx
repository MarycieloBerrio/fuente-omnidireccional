import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/ui/StatusBadge';
import { OCTAVE_BANDS, ISO_DIRECTIVITY_LIMITS } from '../types';
import type { Status } from '../types';
import { FileText, Download } from 'lucide-react';

interface ComplianceCriterion {
  label: string;
  status: Status;
  detail: string;
}

function ExportButton({ label, disabled }: { label: string; disabled?: boolean }) {
  return (
    <div className="relative group">
      <button
        disabled={disabled}
        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
          disabled
            ? 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
            : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'
        }`}
      >
        <Download size={15} />
        {label}
      </button>
      {disabled && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 bg-gray-900 text-white text-xs rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Disponible en próxima versión
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
        </div>
      )}
    </div>
  );
}

export function Reporte() {
  const { sessions, activeSessionId } = useAppStore();
  const activeSession = sessions.find((s) => s.id === activeSessionId)!;

  const [room, setRoom] = useState(activeSession.room);
  const [operator, setOperator] = useState(activeSession.operator);
  const [date, setDate] = useState(new Date(activeSession.date).toISOString().slice(0, 10));
  const [norm, setNorm] = useState('ISO 3382-1:2009');

  // Build compliance criteria
  const directivityResults: ComplianceCriterion[] = OCTAVE_BANDS.map((band) => {
    const pts = activeSession.directivity[band];
    const maxDev = Math.max(...pts.map((p) => Math.abs(p.level)));
    const limit = ISO_DIRECTIVITY_LIMITS[band];
    const ratio = maxDev / limit;
    const status: Status = ratio <= 0.8 ? 'ok' : ratio <= 1.0 ? 'warn' : 'error';
    return {
      label: `Directividad ${band} Hz`,
      status,
      detail: `Desv. máx: ${maxDev.toFixed(2)} dB | Límite: ±${limit} dB`,
    };
  });

  const snrStatus: Status = activeSession.snrMargin >= 55 ? 'ok' : activeSession.snrMargin >= 45 ? 'warn' : 'error';
  const splStatus: Status = activeSession.spl >= 85 ? 'ok' : 'warn';
  const overallStatus: Status = directivityResults.every((r) => r.status === 'ok') && snrStatus === 'ok' ? 'ok'
    : directivityResults.some((r) => r.status === 'error') ? 'error' : 'warn';

  const allCriteria: ComplianceCriterion[] = [
    { label: 'Nivel SPL de excitación', status: splStatus, detail: `${activeSession.spl.toFixed(1)} dB — mínimo 85 dB recomendado` },
    { label: 'Margen SNR', status: snrStatus, detail: `${activeSession.snrMargin.toFixed(1)} dB — umbral: 45 dB` },
    ...directivityResults,
  ];

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reporte de conformidad</h1>
          <p className="text-sm text-gray-500 mt-1">Resumen normativo ISO 3382-1</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge
            status={overallStatus}
            label={overallStatus === 'ok' ? 'Cumple norma' : overallStatus === 'warn' ? 'Cumplimiento parcial' : 'No cumple'}
          />
          <ExportButton label="Exportar PDF" disabled />
          <ExportButton label="Exportar CSV" disabled />
          <ExportButton label="Exportar WAV" disabled />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Metadata + compliance */}
        <div className="space-y-6">
          {/* Metadata form */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText size={16} className="text-gray-400" />
              Metadatos del ensayo
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Recinto</label>
                <input
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Operador</label>
                <input
                  value={operator}
                  onChange={(e) => setOperator(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Fecha de medición</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Norma de referencia</label>
                <input
                  value={norm}
                  onChange={(e) => setNorm(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Compliance list */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Criterios de conformidad</h2>
            <div className="space-y-2">
              {allCriteria.map((criterion, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-3 rounded-lg border border-gray-100 hover:bg-gray-50"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{criterion.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{criterion.detail}</p>
                  </div>
                  <StatusBadge status={criterion.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
