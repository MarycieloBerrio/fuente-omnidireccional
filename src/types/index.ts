export type OctaveBand = 125 | 250 | 500 | 1000 | 2000 | 4000;
export const OCTAVE_BANDS: OctaveBand[] = [125, 250, 500, 1000, 2000, 4000];

export type Status = 'ok' | 'warn' | 'error';

export interface BandParams {
  T20: number;
  T30: number;
  EDT: number;
  C80: number;
  D50: number;
  Ts: number;
}

export type AcousticParams = Record<OctaveBand, BandParams>;

export interface DirectivityPoint {
  angle: number;
  level: number;
}

export type DirectivityData = Record<OctaveBand, DirectivityPoint[]>;

export interface DirectivityBandResult {
  band: OctaveBand;
  maxDeviation: number;
  limit: number;
  status: Status;
}

export interface Session {
  id: string;
  name: string;
  room: string;
  date: string;
  spl: number;
  snrMargin: number;
  params: AcousticParams;
  directivity: DirectivityData;
  status: Status;
  operator: string;
}

export interface HardwareDevice {
  id: string;
  name: string;
  type: 'amplifier' | 'audio_interface' | 'calibrator' | 'microphone';
  status: Status;
  channel?: number;
}

export interface MicrophoneChannel {
  id: number;
  status: Status;
}

// ISO 3382-1 Table 1 directivity limits per band
export const ISO_DIRECTIVITY_LIMITS: Record<OctaveBand, number> = {
  125: 1,
  250: 1,
  500: 1,
  1000: 3,
  2000: 5,
  4000: 6,
};

// ISO 3382-1 recommended reverberation time ranges (for large concert halls)
export const ISO_T30_RANGES: Record<OctaveBand, { min: number; max: number }> = {
  125: { min: 1.0, max: 3.0 },
  250: { min: 0.9, max: 2.5 },
  500: { min: 0.8, max: 2.0 },
  1000: { min: 0.8, max: 2.0 },
  2000: { min: 0.7, max: 1.8 },
  4000: { min: 0.6, max: 1.5 },
};
