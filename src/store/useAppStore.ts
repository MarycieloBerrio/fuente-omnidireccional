import { create } from 'zustand';
import type { OctaveBand, Session } from '../types';
import { SESSIONS, HARDWARE_DEVICES, MICROPHONE_CHANNELS } from '../mock/data';
import type { HardwareDevice, MicrophoneChannel } from '../types';

interface AppState {
  sessions: Session[];
  activeSessionId: string;
  selectedBand: OctaveBand;
  hardware: HardwareDevice[];
  micChannels: MicrophoneChannel[];
  measurementRunning: boolean;
  measurementProgress: number;

  // Actions
  setActiveSession: (id: string) => void;
  setSelectedBand: (band: OctaveBand) => void;
  startMeasurement: () => void;
  stopMeasurement: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  sessions: SESSIONS,
  activeSessionId: SESSIONS[2].id, // default: Auditorio Principal
  selectedBand: 1000,
  hardware: HARDWARE_DEVICES,
  micChannels: MICROPHONE_CHANNELS,
  measurementRunning: false,
  measurementProgress: 0,

  setActiveSession: (id) => set({ activeSessionId: id }),
  setSelectedBand: (band) => set({ selectedBand: band }),
  startMeasurement: () => {
    set({ measurementRunning: true, measurementProgress: 0 });
    // Simulate progress
    let p = 0;
    const interval = setInterval(() => {
      p += 2;
      if (p >= 100) {
        clearInterval(interval);
        set({ measurementRunning: false, measurementProgress: 100 });
      } else {
        set({ measurementProgress: p });
      }
    }, 200);
  },
  stopMeasurement: () => set({ measurementRunning: false, measurementProgress: 0 }),
}));
