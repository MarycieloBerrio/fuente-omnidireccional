import type {
  Session,
  HardwareDevice,
  MicrophoneChannel,
  AcousticParams,
  DirectivityData,
  OctaveBand,
} from '../types';
import { OCTAVE_BANDS } from '../types';

// Helper: generate polar directivity data for a source at given band
// Slightly imperfect omnidirectional source with controlled deviations
function generatePolarData(_band: OctaveBand, maxDev: number): { angle: number; level: number }[] {
  const points: { angle: number; level: number }[] = [];
  for (let angle = 0; angle < 360; angle += 5) {
    const rad = (angle * Math.PI) / 180;
    // Base omnidirectional pattern + harmonic perturbations scaled by band
    const deviation =
      maxDev * 0.4 * Math.cos(rad) +
      maxDev * 0.3 * Math.cos(2 * rad + 0.5) +
      maxDev * 0.2 * Math.cos(3 * rad + 1.0) +
      (Math.random() * maxDev * 0.1 - maxDev * 0.05);
    points.push({ angle, level: Number((0 + deviation).toFixed(2)) });
  }
  return points;
}

function makeDirectivity(deviations: Record<OctaveBand, number>): DirectivityData {
  return {
    125: generatePolarData(125, deviations[125]),
    250: generatePolarData(250, deviations[250]),
    500: generatePolarData(500, deviations[500]),
    1000: generatePolarData(1000, deviations[1000]),
    2000: generatePolarData(2000, deviations[2000]),
    4000: generatePolarData(4000, deviations[4000]),
  };
}

// Session 1: Aula 101 — small classroom, compliant
const session1Params: AcousticParams = {
  125: { T20: 0.72, T30: 0.75, EDT: 0.68, C80: 2.1, D50: 0.55, Ts: 88 },
  250: { T20: 0.68, T30: 0.70, EDT: 0.63, C80: 2.8, D50: 0.58, Ts: 82 },
  500: { T20: 0.61, T30: 0.63, EDT: 0.58, C80: 3.5, D50: 0.62, Ts: 74 },
  1000: { T20: 0.55, T30: 0.57, EDT: 0.52, C80: 4.2, D50: 0.65, Ts: 67 },
  2000: { T20: 0.48, T30: 0.50, EDT: 0.45, C80: 4.8, D50: 0.68, Ts: 61 },
  4000: { T20: 0.42, T30: 0.43, EDT: 0.39, C80: 5.1, D50: 0.70, Ts: 55 },
};

// Session 2: Aula 203 — medium classroom, borderline at high frequencies
const session2Params: AcousticParams = {
  125: { T20: 0.95, T30: 0.98, EDT: 0.90, C80: 0.8, D50: 0.47, Ts: 112 },
  250: { T20: 0.88, T30: 0.91, EDT: 0.83, C80: 1.2, D50: 0.50, Ts: 105 },
  500: { T20: 0.82, T30: 0.85, EDT: 0.78, C80: 1.8, D50: 0.53, Ts: 98 },
  1000: { T20: 0.78, T30: 0.80, EDT: 0.74, C80: 2.3, D50: 0.56, Ts: 90 },
  2000: { T20: 0.75, T30: 0.77, EDT: 0.71, C80: 2.9, D50: 0.59, Ts: 84 },
  4000: { T20: 0.70, T30: 0.72, EDT: 0.67, C80: 3.4, D50: 0.62, Ts: 78 },
};

// Session 3: Auditorio Principal — large hall, long reverberation
const session3Params: AcousticParams = {
  125: { T20: 1.85, T30: 1.92, EDT: 1.78, C80: -2.8, D50: 0.32, Ts: 148 },
  250: { T20: 1.72, T30: 1.78, EDT: 1.65, C80: -2.1, D50: 0.35, Ts: 138 },
  500: { T20: 1.58, T30: 1.63, EDT: 1.51, C80: -1.5, D50: 0.38, Ts: 128 },
  1000: { T20: 1.45, T30: 1.50, EDT: 1.38, C80: -0.8, D50: 0.41, Ts: 118 },
  2000: { T20: 1.32, T30: 1.36, EDT: 1.25, C80: 0.2, D50: 0.44, Ts: 108 },
  4000: { T20: 1.18, T30: 1.22, EDT: 1.12, C80: 1.1, D50: 0.47, Ts: 98 },
};

// Session 4: Sala de Ensayos — rehearsal room, non-compliant directivity
const session4Params: AcousticParams = {
  125: { T20: 0.52, T30: 0.54, EDT: 0.48, C80: 5.8, D50: 0.72, Ts: 62 },
  250: { T20: 0.48, T30: 0.50, EDT: 0.44, C80: 6.2, D50: 0.74, Ts: 57 },
  500: { T20: 0.45, T30: 0.46, EDT: 0.41, C80: 6.8, D50: 0.76, Ts: 52 },
  1000: { T20: 0.41, T30: 0.42, EDT: 0.38, C80: 7.2, D50: 0.78, Ts: 47 },
  2000: { T20: 0.38, T30: 0.39, EDT: 0.35, C80: 7.6, D50: 0.80, Ts: 43 },
  4000: { T20: 0.35, T30: 0.36, EDT: 0.32, C80: 8.0, D50: 0.82, Ts: 39 },
};

export const SESSIONS: Session[] = [
  {
    id: 'ses-001',
    name: 'Medición 001',
    room: 'Aula 101',
    date: '2026-03-10T09:30:00',
    spl: 88.5,
    snrMargin: 58.2,
    params: session1Params,
    directivity: makeDirectivity({ 125: 0.7, 250: 0.8, 500: 0.9, 1000: 1.8, 2000: 3.2, 4000: 4.1 }),
    status: 'ok',
    operator: 'Ing. Martínez',
  },
  {
    id: 'ses-002',
    name: 'Medición 002',
    room: 'Aula 203',
    date: '2026-03-12T14:00:00',
    spl: 85.0,
    snrMargin: 45.6,
    params: session2Params,
    directivity: makeDirectivity({ 125: 0.9, 250: 0.95, 500: 0.98, 1000: 3.2, 2000: 4.8, 4000: 5.5 }),
    status: 'warn',
    operator: 'Ing. Gómez',
  },
  {
    id: 'ses-003',
    name: 'Medición 003',
    room: 'Auditorio Principal',
    date: '2026-03-15T10:00:00',
    spl: 94.2,
    snrMargin: 63.8,
    params: session3Params,
    directivity: makeDirectivity({ 125: 0.6, 250: 0.7, 500: 0.8, 1000: 2.1, 2000: 4.2, 4000: 5.8 }),
    status: 'ok',
    operator: 'Ing. Martínez',
  },
  {
    id: 'ses-004',
    name: 'Medición 004',
    room: 'Sala de Ensayos',
    date: '2026-03-18T16:30:00',
    spl: 79.3,
    snrMargin: 38.5,
    params: session4Params,
    directivity: makeDirectivity({ 125: 1.2, 250: 1.3, 500: 1.4, 1000: 3.8, 2000: 6.2, 4000: 7.5 }),
    status: 'error',
    operator: 'Ing. López',
  },
];

export const HARDWARE_DEVICES: HardwareDevice[] = [
  { id: 'hw-001', name: 'Amplificador de potencia', type: 'amplifier', status: 'ok' },
  { id: 'hw-002', name: 'Interfaz de audio (RME)', type: 'audio_interface', status: 'ok' },
  { id: 'hw-003', name: 'Calibrador acústico', type: 'calibrator', status: 'warn' },
];

export const MICROPHONE_CHANNELS: MicrophoneChannel[] = Array.from({ length: 18 }, (_, i) => ({
  id: i + 1,
  status: i === 4 ? 'error' : i === 11 ? 'warn' : 'ok',
}));

// Decay curve data for DecayChart (dB vs time)
// Simulates energy decay from 0 dB at t=0 down to noise floor
export function generateDecayData(T30: number): { t: number; level: number }[] {
  const points: { t: number; level: number }[] = [];
  const noiseFloor = -65;
  const steps = 120;
  const duration = T30 * 1.5;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * duration;
    const decayRate = -60 / T30;
    const ideal = decayRate * t;
    const noise = Math.random() * 1.2 - 0.6;
    const level = Math.max(ideal + noise, noiseFloor);
    points.push({ t: Number(t.toFixed(3)), level: Number(level.toFixed(2)) });
  }
  return points;
}

// Compliance bands data for Dashboard bar chart
export function getComplianceData(session: Session) {
  return OCTAVE_BANDS.map((band) => {
    const p = session.params[band];
    // Use T30 relative uniformity as compliance indicator
    const avgT30 = OCTAVE_BANDS.reduce((s, b) => s + session.params[b].T30, 0) / 6;
    const deviation = Math.abs(p.T30 - avgT30) / avgT30;
    const status = deviation < 0.1 ? 'ok' : deviation < 0.25 ? 'warn' : 'error';
    return {
      band: `${band} Hz`,
      T30: p.T30,
      EDT: p.EDT,
      status,
    };
  });
}
