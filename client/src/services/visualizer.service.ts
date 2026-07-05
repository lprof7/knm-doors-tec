import api from './api';

export interface ComposeResponse {
  success: boolean;
  resultImage: string;
  doorName: string;
}

export async function composeDoorImage(doorId: string, roomImageBase64: string): Promise<ComposeResponse> {
  const res = await api.post('/visualizer/compose', { doorId, roomImageBase64 });
  return res.data;
}
