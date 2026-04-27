import { useAppStore } from '../store/useAppStore';
import { MetricCard } from '../components/ui/MetricCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { OCTAVE_BANDS, ISO_DIRECTIVITY_LIMITS } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { Status } from '../types';

function getBarColor(status: Status) {
  return status === 'ok' ? '#22c55e' : status === 'warn' ? '#facc15' : '#ef4444';
}

export function Dashboard() {
  const { sessions, activeSessionId, setActiveSession, micChannels } = useAppStore();
  const activeSession = sessions.find((s) => s.id === activeSessionId)!;

  const activeMics = micChannels.filter((c) => c.status === 'ok').length;

  // Directivity avg deviation across bands for active session
  const avgDirectivity = OCTAVE_BANDS.reduce((sum, band) => {
    const pts = activeSession.directivity[band];
    const maxDev = Math.max(...pts.map((p) => Math.abs(p.level)));
    return sum + maxDev;
  }, 0) / OCTAVE_BANDS.length;

  // Bar chart data: T30 per band colored by compliance vs ISO limits directivity
  const barData = OCTAVE_BANDS.map((band) => {
    const pts = activeSession.directivity[band];
    const maxDev = Math.max(...pts.map((p) => Math.abs(p.level)));
    const limit = ISO_DIRECTIVITY_LIMITS[band];
    const ratio = maxDev / limit;
    const status: Status = ratio <= 0.8 ? 'ok' : ratio <= 1.0 ? 'warn' : 'error';
    return {
      band: `${band} Hz`,
      T30: activeSession.params[band].T30,
      status,
    };
  });

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Resumen de medición activa — ISO 3382-1
        </p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <MetricCard
          label="SPL actual"
          value={activeSession.spl.toFixed(1)}
          unit="dB"
          status={activeSession.spl >= 85 ? 'ok' : activeSession.spl >= 75 ? 'warn' : 'error'}
          sublabel={`Margen SNR: ${activeSession.snrMargin.toFixed(1)} dB`}
        />
        <MetricCard
          label="Recinto activo"
          value={activeSession.room}
          status={activeSession.status}
          sublabel={`Op: ${activeSession.operator}`}
        />
        <MetricCard
          label="Directividad promedio"
          value={avgDirectivity.toFixed(2)}
          unit="dB"
          status={avgDirectivity <= 2 ? 'ok' : avgDirectivity <= 4 ? 'warn' : 'error'}
          sublabel="Desviación media"
        />
        <MetricCard
          label="Micrófonos activos"
          value={`${activeMics}/18`}
          status={activeMics === 18 ? 'ok' : activeMics >= 15 ? 'warn' : 'error'}
          sublabel={`${18 - activeMics} con falla`}
        />
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* T30 bar chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">T30 por banda de octava</h2>
            <span className="text-xs text-gray-400">Color = cumplimiento directividad</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis
                dataKey="band"
                tick={{ fontSize: 11, fill: '#6b7280' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => `${v}s`}
                tick={{ fontSize: 11, fill: '#6b7280' }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip
                formatter={(v) => [`${Number(v).toFixed(2)} s`, 'T30']}
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
              />
              <Bar dataKey="T30" radius={[4, 4, 0, 0]}>
                {barData.map((entry, i) => (
                  <Cell key={i} fill={getBarColor(entry.status)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          {/* Legend */}
          <div className="flex items-center gap-4 mt-2">
            {(['ok', 'warn', 'error'] as Status[]).map((s) => (
              <div key={s} className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm inline-block" style={{ background: getBarColor(s) }} />
                <span className="text-xs text-gray-500">
                  {s === 'ok' ? 'Cumple' : s === 'warn' ? 'Límite' : 'Excede'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Sessions table */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Sesiones recientes</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Recinto</th>
                <th className="text-left pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Fecha</th>
                <th className="text-right pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">SPL</th>
                <th className="text-right pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">Estado</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr
                  key={s.id}
                  className={`border-b border-gray-100 cursor-pointer transition-colors ${
                    s.id === activeSessionId ? 'bg-gray-50' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => setActiveSession(s.id)}
                >
                  <td className="py-2.5">
                    <div>
                      <p className="font-medium text-gray-900">{s.room}</p>
                      <p className="text-xs text-gray-400">{s.operator}</p>
                    </div>
                  </td>
                  <td className="py-2.5 text-gray-500 text-xs">
                    {new Date(s.date).toLocaleDateString('es-CO', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="py-2.5 text-right font-mono text-gray-700">
                    {s.spl.toFixed(1)} dB
                  </td>
                  <td className="py-2.5 text-right">
                    <StatusBadge status={s.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
