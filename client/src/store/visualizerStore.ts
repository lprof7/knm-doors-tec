import { create } from 'zustand';
import axios from 'axios';
import { Door } from '../types';

export type VisualizerState = 'idle' | 'door_selected' | 'image_uploaded' | 'processing' | 'result' | 'error' | 'manual';

interface VisualizerStore {
  currentState: VisualizerState;
  selectedDoor: Door | null;
  roomImageBase64: string | null;
  resultImage: string | null;
  errorMessage: string | null;
  selectDoor: (door: Door | null) => void;
  uploadRoomImage: (base64: string) => void;
  compose: () => Promise<void>;
  setResult: (resultImage: string) => void;
  startManual: () => void;
  reset: () => void;
}

export const useVisualizerStore = create<VisualizerStore>((set, get) => ({
  currentState: 'idle',
  selectedDoor: null,
  roomImageBase64: null,
  resultImage: null,
  errorMessage: null,

  selectDoor: (door) => {
    console.log('[VisualizerStore] selectDoor:', door ? `${door.name} (${door.id})` : 'null (clearing)');
    set({
      selectedDoor: door,
      currentState: door ? 'door_selected' : 'idle',
      roomImageBase64: null,
      resultImage: null,
      errorMessage: null,
    });
  },

  uploadRoomImage: (base64) => {
    console.log('[VisualizerStore] uploadRoomImage, base64 length:', base64.length);
    set({
      roomImageBase64: base64,
      currentState: 'image_uploaded',
    });
  },

  compose: async () => {
    const { selectedDoor, roomImageBase64 } = get();
    console.log('[VisualizerStore] compose() called');
    console.log('[VisualizerStore]   selectedDoor:', selectedDoor?.name);
    console.log('[VisualizerStore]   roomImageBase64 length:', roomImageBase64?.length);

    if (!selectedDoor || !roomImageBase64) {
      console.error('[VisualizerStore] Cannot compose: missing door or room image');
      return;
    }

    set({ currentState: 'processing', errorMessage: null });

    try {
      console.log('[VisualizerStore] Sending POST /api/visualizer/compose...');
      const startTime = Date.now();

      const res = await axios.post('/api/visualizer/compose', {
        doorId: selectedDoor.id,
        roomImageBase64,
      }, {
        timeout: 120000, // 2 minute timeout for Gemini processing
      });

      const elapsed = Date.now() - startTime;
      console.log('[VisualizerStore] Response received in', elapsed, 'ms');
      console.log('[VisualizerStore] Response status:', res.status);
      console.log('[VisualizerStore] Response data keys:', Object.keys(res.data));
      console.log('[VisualizerStore] success:', res.data?.success);
      console.log('[VisualizerStore] doorName:', res.data?.doorName);
      console.log('[VisualizerStore] resultImage length:', res.data?.resultImage?.length || 0);

      if (res.data && res.data.success) {
        const isMock = res.data._mock === true;
        console.log('[VisualizerStore] Composition successful!', isMock ? '(MOCK - rate limited)' : '(REAL Gemini)');
        set({
          resultImage: res.data.resultImage,
          currentState: 'result',
        });
      } else {
        const errorMsg = res.data?.error || 'No image returned from server';
        console.error('[VisualizerStore] Server returned unsuccessful:', errorMsg);
        throw new Error(errorMsg);
      }
    } catch (err: any) {
      console.error('[VisualizerStore] ===== COMPOSITION FAILED =====');
      console.error('[VisualizerStore] Error name:', err.name);
      console.error('[VisualizerStore] Error message:', err.message);
      console.error('[VisualizerStore] Error code:', err.code);

      if (err.response) {
        console.error('[VisualizerStore] Response status:', err.response.status);
        console.error('[VisualizerStore] Response data:', JSON.stringify(err.response.data));
      } else if (err.request) {
        console.error('[VisualizerStore] No response received. Network error or timeout.');
      }

      const errorMessage = 
        err.response?.data?.error || 
        (err.code === 'ECONNABORTED' ? 'Request timed out. The AI compositing took too long. Please try again.' : 
        err.message || 'Compositing failed. Please try again.');

      console.error('[VisualizerStore] Final error message:', errorMessage);

      set({
        currentState: 'error',
        errorMessage,
      });
    }
  },

  setResult: (resultImage) => {
    console.log('[VisualizerStore] setResult() - length:', resultImage.length);
    set({ resultImage, currentState: 'result' });
  },

  startManual: () => {
    console.log('[VisualizerStore] startManual() - switching to manual compositing');
    set({ currentState: 'manual', errorMessage: null });
  },

  reset: () => {
    const hasDoor = !!get().selectedDoor;
    console.log('[VisualizerStore] reset() - hasDoor:', hasDoor);
    set({
      currentState: hasDoor ? 'door_selected' : 'idle',
      roomImageBase64: null,
      resultImage: null,
      errorMessage: null,
    });
  },
}));
