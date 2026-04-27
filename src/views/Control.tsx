import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { HardwareStatus } from '../components/ui/HardwareStatus';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Play, Square } from 'lucide-react';

type SignalType = 'sweep' | 'mls' | 'pink' | 'impulse';

const SIGNAL_OPTIONS: { value: SignalType; label: string; description: string }[] = [
  { value: 'sweep', label: 'Sweep exponencial', description: 'Señal de barrido logarítmico (ESS)' },
  { value: 'mls', label: 'MLS', description: 'Secuencia de longitud máxima' },
  { value: 'pink', label: 'Ruido rosa', description: 'Ruido de banda ancha ponderado' },
  { value: 'impulse', label: 'Impulso', description: 'Disparo de pistola / globo' },
];

const SNR_THRESHOLD = 45;

export function Control() {
  const { hardware, micChannels, measurementRunning, measurementProgress, startMeasurement, stopMeasurement } = useAppStore();

  const [signalType, setSignalType] = useState<SignalType>('sweep');
  const [outputLevel, setOutputLevel] = useState(80);
  const [sweepDuration, setSweepDuration] = useState(8);
  const [averages, setAverages] = useState(3);
  const snrMargin = 52.4; // simulated current SNR

  const snrStatus = snrMargin >= SNR_THRESHOLD + 10 ? 'ok' : snrMargin >= SNR_THRESHOLD ? 'warn' : 'error';

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Control de señal</h1>
        <p className="text-sm text-gray-500 mt-1">Configuración de hardware y parámetros de adquisición</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left column: signal config */}
        <div className="col-span-2 space-y-6">
          {/* Signal type */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Tipo de señal de excitación</h2>
            <div className="grid grid-cols-2 gap-3">
              {SIGNAL_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    signalType === opt.value
                      ? 'border-gray-900 bg-gray-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="signal"
                    value={opt.value}
                    checked={signalType === opt.value}
                    onChange={() => setSignalType(opt.value)}
                    className="mt-0.5 accent-gray-900"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{opt.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{opt.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Parameters */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-5">Parámetros de adquisición</h2>
            <div className="space-y-6">
              {/* Output level */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Nivel de salida</label>
                  <span className="text-sm font-mono font-semibold text-gray-900">{outputLevel}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={outputLevel}
                  onChange={(e) => setOutputLevel(Number(e.target.value))}
                  className="w-full accent-gray-900"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>10%</span><span>100%</span>
                </div>
              </div>

              {/* Sweep duration */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Duración del sweep</label>
                  <span className="text-sm font-mono font-semibold text-gray-900">{sweepDuration} s</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={30}
                  value={sweepDuration}
                  onChange={(e) => setSweepDuration(Number(e.target.value))}
                  className="w-full accent-gray-900"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>1 s</span><span>30 s</span>
                </div>
              </div>

              {/* Averages */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Promediados sincrónicos</label>
                  <span className="text-sm font-mono font-semibold text-gray-900">{averages}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={1}
                  value={averages}
                  onChange={(e) => setAverages(Number(e.target.value))}
                  className="w-full accent-gray-900"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>1</span><span>8</span>
                </div>
              </div>
            </div>
          </div>

          {/* SNR */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-900">Margen SNR</h2>
              <StatusBadge status={snrStatus} label={`${snrMargin.toFixed(1)} dB`} />
            </div>
            <div className="relative">
              <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden">
                <div
                  className={`h-4 rounded-full transition-all ${
                    snrStatus === 'ok' ? 'bg-green-500' : snrStatus === 'warn' ? 'bg-yellow-400' : 'bg-red-500'
                  }`}
                  style={{ width: `${Math.min(100, (snrMargin / 80) * 100)}%` }}
                />
              </div>
              {/* Threshold line */}
              <div
                className="absolute top-0 h-4 w-px bg-gray-600"
                style={{ left: `${(SNR_THRESHOLD / 80) * 100}%` }}
              />
              <div
                className="absolute -top-5 text-xs text-gray-600 font-medium"
                style={{ left: `${(SNR_THRESHOLD / 80) * 100}%`, transform: 'translateX(-50%)' }}
              >
                {SNR_THRESHOLD} dB
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Umbral mínimo ISO 3382-1: {SNR_THRESHOLD} dB sobre el ruido de fondo
            </p>
          </div>

          {/* Mic channels */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-900">Canales de micrófono</h2>
              <span className="text-xs text-gray-500">
                {micChannels.filter((c) => c.status === 'ok').length}/18 activos
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {micChannels.map((ch) => (
                <div
                  key={ch.id}
                  title={`Canal ${ch.id}: ${ch.status}`}
                  className={`rounded-lg p-2.5 flex flex-col items-center gap-1 border ${
                    ch.status === 'ok'
                      ? 'bg-green-50 border-green-200'
                      : ch.status === 'warn'
                      ? 'bg-yellow-50 border-yellow-200'
                      : 'bg-red-50 border-red-200'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      ch.status === 'ok' ? 'bg-green-500' : ch.status === 'warn' ? 'bg-yellow-400' : 'bg-red-500'
                    }`}
                  />
                  <span className="text-xs font-mono font-semibold text-gray-700">{ch.id}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action button */}
          <div className="flex justify-end">
            {measurementRunning ? (
              <div className="flex flex-col items-end gap-2 w-full">
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-gray-900 h-2 rounded-full transition-all"
                    style={{ width: `${measurementProgress}%` }}
                  />
                </div>
                <button
                  onClick={stopMeasurement}
                  className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors"
                >
                  <Square size={16} />
                  Detener medición
                </button>
              </div>
            ) : (
              <button
                onClick={startMeasurement}
                className="flex items-center gap-2 px-8 py-3.5 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-xl transition-colors text-base"
              >
                <Play size={18} />
                Iniciar medición
              </button>
            )}
          </div>
        </div>

        {/* Right column: hardware */}
        <div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold text-gray-900 mb-4">Estado de hardware</h2>
            <HardwareStatus devices={hardware} />
          </div>
        </div>
      </div>
    </div>
  );
}
