import type { OctaveBand, Status } from '../../types';
import { OCTAVE_BANDS, ISO_DIRECTIVITY_LIMITS } from '../../types';
import { StatusBadge } from './StatusBadge';

interface BandRow {
  band: OctaveBand;
  measured: number;
  limit: number;
  deviation: number;
  status: Status;
}

interface Props {
  data: Record<OctaveBand, number>; // measured max deviation per band
}

function getStatus(deviation: number, limit: number): Status {
  const ratio = deviation / limit;
  if (ratio <= 0.8) return 'ok';
  if (ratio <= 1.0) return 'warn';
  return 'error';
}

export function FreqBandTable({ data }: Props) {
  const rows: BandRow[] = OCTAVE_BANDS.map((band) => {
    const measured = Math.abs(data[band]);
    const limit = ISO_DIRECTIVITY_LIMITS[band];
    const deviation = measured - limit;
    const status = getStatus(measured, limit);
    return { band, measured, limit, deviation, status };
  });

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-2.5 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Banda
            </th>
            <th className="text-right py-2.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Medido (dB)
            </th>
            <th className="text-right py-2.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Límite ISO (dB)
            </th>
            <th className="text-right py-2.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Desviación
            </th>
            <th className="text-right py-2.5 pl-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Estado
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.band} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-3 pr-4 font-medium text-gray-900">{row.band} Hz</td>
              <td className="py-3 px-4 text-right font-mono text-gray-700">
                {row.measured.toFixed(2)}
              </td>
              <td className="py-3 px-4 text-right font-mono text-gray-500">
                ±{row.limit.toFixed(1)}
              </td>
              <td
                className={`py-3 px-4 text-right font-mono ${
                  row.deviation > 0 ? 'text-red-600' : 'text-green-700'
                }`}
              >
                {row.deviation > 0 ? '+' : ''}
                {row.deviation.toFixed(2)}
              </td>
              <td className="py-3 pl-4 text-right">
                <StatusBadge status={row.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
