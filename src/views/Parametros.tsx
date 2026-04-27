import { useAppStore } from '../store/useAppStore';
import { DecayChart } from '../components/ui/DecayChart';
import { StatusBadge } from '../components/ui/StatusBadge';
import { OCTAVE_BANDS } from '../types';
import type { OctaveBand, Status } from '../types';

function t30Status(T30: number, _band?: OctaveBand): Status {
  // For classrooms: T30 ideally 0.4–1.2 s
  if (T30 >= 0.4 && T30 <= 1.2) return 'ok';
  if (T30 >= 0.3 && T30 <= 1.5) return 'warn';
  return 'error';
}

function edtStatus(EDT: number): Status {
  if (EDT >= 0.3 && EDT <= 1.5) return 'ok';
  if (EDT >= 0.2 && EDT <= 2.0) return 'warn';
  return 'error';
}

function c80Status(C80: number): Status {
  // ISO: good intelligibility > -2 dB, excellent > 0 dB
  if (C80 >= 0) return 'ok';
  if (C80 >= -3) return 'warn';
  return 'error';
}

function d50Status(D50: number): Status {
  if (D50 >= 0.5) return 'ok';
  if (D50 >= 0.4) return 'warn';
  return 'error';
}

export function Parametros() {
  const { sessions, activeSessionId, setActiveSession, selectedBand, setSelectedBand } = useAppStore();
  const activeSession = sessions.find((s) => s.id === activeSessionId)!;
  const bp = activeSession.params[selectedBand];

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Parámetros acústicos</h1>
        <p className="text-sm text-gray-500 mt-1">
          Curvas de decaimiento e indicadores ISO 3382-1
        </p>
      </div>

      {/* Session selector */}
      <div className="flex items-center gap-3 mb-6">
        <span className="text-sm text-gray-500 font-medium">Sesión:</span>
        <div className="flex gap-2 flex-wrap">
          {sessions.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSession(s.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                s.id === activeSessionId
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s.room}
            </button>
          ))}
        </div>
      </div>

      {/* Band selector */}
      <div className="flex items-center gap-3 mb-6">
        <span className="text-sm text-gray-500 font-medium">Banda:</span>
        <div className="flex gap-2 flex-wrap">
          {OCTAVE_BANDS.map((band) => (
            <button
              key={band}
              onClick={() => setSelectedBand(band)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                selectedBand === band
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {band} Hz
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Decay chart (spans 2 cols) */}
        <div className="col-span-2">
          <DecayChart band={selectedBand} T20={bp.T20} T30={bp.T30} />
        </div>

        {/* Right: key parameters */}
        <div className="space-y-4">
          {/* EDT */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">EDT</span>
              <StatusBadge status={edtStatus(bp.EDT)} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{bp.EDT.toFixed(2)} <span className="text-sm font-normal text-gray-500">s</span></p>
            <p className="text-xs text-gray-400 mt-1">Early Decay Time</p>
          </div>

          {/* T20 */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">T20</span>
              <StatusBadge status={t30Status(bp.T20, selectedBand)} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{bp.T20.toFixed(2)} <span className="text-sm font-normal text-gray-500">s</span></p>
            <p className="text-xs text-gray-400 mt-1">Tiempo de reverberación (−5 a −25 dB)</p>
          </div>

          {/* T30 */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">T30</span>
              <StatusBadge status={t30Status(bp.T30, selectedBand)} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{bp.T30.toFixed(2)} <span className="text-sm font-normal text-gray-500">s</span></p>
            <p className="text-xs text-gray-400 mt-1">Tiempo de reverberación (−5 a −35 dB)</p>
          </div>
        </div>
      </div>

      {/* Full params table */}
      <div className="mt-6 bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">
          Parámetros completos — {activeSession.room}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2.5 pr-6 text-xs font-semibold text-gray-500 uppercase tracking-wide">Parámetro</th>
                {OCTAVE_BANDS.map((b) => (
                  <th key={b} className="text-right py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {b} Hz
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  { key: 'C80', label: 'C80 (dB)', fmt: (v: number) => v.toFixed(1), status: (v: number) => c80Status(v) },
                  { key: 'D50', label: 'D50', fmt: (v: number) => v.toFixed(2), status: (v: number) => d50Status(v) },
                  { key: 'Ts', label: 'Ts (ms)', fmt: (v: number) => v.toFixed(0), status: (_: number) => 'ok' as Status },
                  { key: 'T20', label: 'T20 (s)', fmt: (v: number) => v.toFixed(2), status: (v: number) => t30Status(v, 1000 as OctaveBand) },
                  { key: 'T30', label: 'T30 (s)', fmt: (v: number) => v.toFixed(2), status: (v: number) => t30Status(v, 1000 as OctaveBand) },
                  { key: 'EDT', label: 'EDT (s)', fmt: (v: number) => v.toFixed(2), status: (v: number) => edtStatus(v) },
                ] as { key: keyof typeof bp; label: string; fmt: (v: number) => string; status: (v: number) => Status }[]
              ).map((row) => (
                <tr key={row.key} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-2.5 pr-6 font-medium text-gray-700">{row.label}</td>
                  {OCTAVE_BANDS.map((band) => {
                    const val = activeSession.params[band][row.key] as number;
                    const st = row.status(val);
                    return (
                      <td key={band} className={`py-2.5 px-3 text-right font-mono ${
                        band === selectedBand ? 'font-bold text-gray-900 bg-gray-50' : 'text-gray-600'
                      }`}>
                        <span className={`inline-flex items-center gap-1`}>
                          {row.fmt(val)}
                          <span className={`w-1.5 h-1.5 rounded-full inline-block ${
                            st === 'ok' ? 'bg-green-500' : st === 'warn' ? 'bg-yellow-400' : 'bg-red-500'
                          }`} />
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
