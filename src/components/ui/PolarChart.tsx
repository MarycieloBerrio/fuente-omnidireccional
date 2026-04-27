import type { OctaveBand } from '../../types';
import { ISO_DIRECTIVITY_LIMITS } from '../../types';

interface DirectivityPoint {
  angle: number;
  level: number;
}

interface Props {
  data: DirectivityPoint[];
  band: OctaveBand;
}

// Convert polar (angle in degrees, radius) to SVG x,y
function polarToXY(angleDeg: number, radius: number, cx: number, cy: number, scale: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * scale * Math.cos(rad),
    y: cy + radius * scale * Math.sin(rad),
  };
}

function pointsToPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  const start = points[0];
  const rest = points.slice(1);
  return `M${start.x.toFixed(2)},${start.y.toFixed(2)} ${rest.map((p) => `L${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')} Z`;
}

export function PolarChart({ data, band }: Props) {
  const size = 300;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = 110;
  const limit = ISO_DIRECTIVITY_LIMITS[band];

  // Normalize: center around 0, show deviation as radius from center
  // Use 10 dB as full scale
  const fullScale = 10;
  const scale = maxRadius / fullScale;

  // Measured pattern path
  const measuredPoints = data.map((p) => {
    const r = fullScale / 2 + p.level; // offset so 0 dB deviation = center ring
    const clamped = Math.max(0, Math.min(fullScale, r));
    return polarToXY(p.angle, clamped, cx, cy, scale);
  });

  // Limit circle (±limit dB drawn as deviation band)
  const limitRadius = (fullScale / 2 + limit) * scale;
  const innerRadius = Math.max(0, (fullScale / 2 - limit)) * scale;

  // Grid circles at 0, ±2, ±5, ±10
  const gridRadii = [0, 2, 5, 10].map((v) => (fullScale / 2 + v) * scale);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">Patrón de directividad</h3>
        <span className="text-xs text-gray-400 font-mono">{band} Hz · límite ±{limit} dB</span>
      </div>
      <div className="flex justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Grid circles */}
          {gridRadii.map((r, i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke="#e5e7eb"
              strokeWidth={0.75}
              strokeDasharray={i === 0 ? '0' : '3 3'}
            />
          ))}

          {/* Limit band (shaded) */}
          <circle cx={cx} cy={cy} r={limitRadius} fill="none" stroke="#fbbf24" strokeWidth={1.5} strokeDasharray="5 3" />
          <circle cx={cx} cy={cy} r={innerRadius} fill="none" stroke="#fbbf24" strokeWidth={1} strokeDasharray="5 3" />

          {/* Axes */}
          {[0, 45, 90, 135].map((a) => {
            const p1 = polarToXY(a, maxRadius, cx, cy, 1);
            const p2 = polarToXY(a + 180, maxRadius, cx, cy, 1);
            return (
              <line
                key={a}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#e5e7eb"
                strokeWidth={0.75}
              />
            );
          })}

          {/* Measured pattern */}
          <path
            d={pointsToPath(measuredPoints)}
            fill="rgba(17,24,39,0.08)"
            stroke="#111827"
            strokeWidth={1.75}
            strokeLinejoin="round"
          />

          {/* Center dot */}
          <circle cx={cx} cy={cy} r={3} fill="#111827" />

          {/* Angle labels */}
          {[0, 90, 180, 270].map((a) => {
            const labelR = maxRadius + 14;
            const p = polarToXY(a, labelR, cx, cy, 1);
            const labels: Record<number, string> = { 0: '0°', 90: '90°', 180: '180°', 270: '270°' };
            return (
              <text
                key={a}
                x={p.x}
                y={p.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={10}
                fill="#9ca3af"
              >
                {labels[a]}
              </text>
            );
          })}
        </svg>
      </div>
      <div className="flex items-center justify-center gap-6 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-px bg-gray-900" style={{ height: 2 }} />
          <span className="text-xs text-gray-500">Medido</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-6" style={{ height: 2, background: '#fbbf24', borderTop: '2px dashed #fbbf24' }} />
          <span className="text-xs text-gray-500">Límite ISO</span>
        </div>
      </div>
    </div>
  );
}
