import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { PolarChart } from '../components/ui/PolarChart';
import { FreqBandTable } from '../components/ui/FreqBandTable';
import type { OctaveBand } from '../types';
import { OCTAVE_BANDS } from '../types';
import { Radio } from 'lucide-react';

const ANGULAR_STEPS = [5, 10, 15, 30];

export function Directividad() {
  const { sessions, activeSessionId, selectedBand, setSelectedBand } = useAppStore();
  const activeSession = sessions.find((s) => s.id === activeSessionId)!;
  const [angularStep, setAngularStep] = useState(5);

  // Compute max deviation per band for FreqBandTable
  const deviationsByBand = Object.fromEntries(
    OCTAVE_BANDS.map((band) => {
      const pts = activeSession.directivity[band];
      const maxDev = Math.max(...pts.map((p) => Math.abs(p.level)));
      return [band, maxDev];
    })
  ) as Record<OctaveBand, number>;

  const currentData = activeSession.directivity[selectedBand];

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Directividad</h1>
        <p className="text-sm text-gray-500 mt-1">
          Patrón de radiación de la fuente — {activeSession.room}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: polar chart + controls */}
        <div className="col-span-2 space-y-5">
          {/* Band selector */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Banda de octava</h2>
            </div>
            <div className="flex gap-2 flex-wrap">
              {OCTAVE_BANDS.map((band) => (
                <button
                  key={band}
                  onClick={() => setSelectedBand(band)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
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

          <PolarChart data={currentData} band={selectedBand} />

          {/* Angular step config */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-gray-900">Paso angular del barrido</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Distancia mínima recomendada: <strong>1.5 m</strong> de la fuente
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              {ANGULAR_STEPS.map((step) => (
                <button
                  key={step}
                  onClick={() => setAngularStep(step)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    angularStep === step
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {step}°
                </button>
              ))}
            </div>
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-600">
                Con un paso de <strong>{angularStep}°</strong> se requieren{' '}
                <strong>{360 / angularStep}</strong> posiciones de medición
                (~{Math.ceil((360 / angularStep) * 1.5)} minutos estimados).
              </p>
            </div>

            <div className="mt-4 flex justify-end">
              <button className="flex items-center gap-2 px-6 py-3 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl transition-colors">
                <Radio size={16} />
                Iniciar barrido angular
              </button>
            </div>
          </div>
        </div>

        {/* Right: freq band table */}
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">
              Cumplimiento ISO 3382-1 — Tabla 1
            </h2>
            <FreqBandTable data={deviationsByBand} />
          </div>

          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4">
            <h3 className="text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2">Referencia normativa</h3>
            <ul className="space-y-1">
              {OCTAVE_BANDS.map((band) => (
                <li key={band} className="flex justify-between text-xs">
                  <span className="text-gray-500">{band} Hz</span>
                  <span className="font-mono text-gray-700">
                    ±{deviationsByBand[band] <= 1 ? '1' : deviationsByBand[band] <= 3 ? '3' : deviationsByBand[band] <= 5 ? '5' : '6'} dB límite
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
