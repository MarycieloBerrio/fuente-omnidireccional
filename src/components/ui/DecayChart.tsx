import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { OctaveBand } from '../../types';
import { generateDecayData } from '../../mock/data';

interface Props {
  band: OctaveBand;
  T20: number;
  T30: number;
}

export function DecayChart({ band, T20, T30 }: Props) {
  const data = generateDecayData(T30);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">Curva de decaimiento</h3>
        <span className="text-xs text-gray-400 font-mono">{band} Hz</span>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="t"
            tickFormatter={(v: number) => `${v.toFixed(1)}s`}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            label={{ value: 'Tiempo (s)', position: 'insideBottom', offset: -2, fontSize: 11, fill: '#9ca3af' }}
          />
          <YAxis
            domain={[-70, 5]}
            tickFormatter={(v: number) => `${v} dB`}
            tick={{ fontSize: 11, fill: '#6b7280' }}
            width={58}
          />
          <Tooltip
            formatter={(value) => [`${Number(value).toFixed(1)} dB`, 'Nivel']}
            labelFormatter={(t) => `t = ${Number(t).toFixed(2)} s`}
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {/* -5 dB line */}
          <ReferenceLine y={-5} stroke="#d1d5db" strokeDasharray="4 4" label={{ value: '−5 dB', fontSize: 10, fill: '#9ca3af' }} />
          {/* T20: from -5 to -25 dB */}
          <ReferenceLine
            x={T20}
            stroke="#f59e0b"
            strokeWidth={1.5}
            label={{ value: `T20=${T20}s`, position: 'top', fontSize: 10, fill: '#f59e0b' }}
          />
          {/* T30: from -5 to -35 dB */}
          <ReferenceLine
            x={T30}
            stroke="#3b82f6"
            strokeWidth={1.5}
            label={{ value: `T30=${T30}s`, position: 'top', fontSize: 10, fill: '#3b82f6' }}
          />
          <Line
            name="Decaimiento"
            type="monotone"
            dataKey="level"
            stroke="#1f2937"
            strokeWidth={1.5}
            dot={false}
            activeDot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
