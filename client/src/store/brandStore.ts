import { create } from 'zustand';
import axios from 'axios';
import { BrandConfig } from '../types';
import { applyTheme } from '../theme/theme';

interface BrandState {
  config: BrandConfig | null;
  loading: boolean;
  token: string | null;
  fetchConfig: () => Promise<void>;
  updateConfig: (newConfig: Partial<BrandConfig>, logoFile?: File) => Promise<void>;
  setToken: (token: string | null) => void;
  logout: () => void;
}

export const useBrandStore = create<BrandState>((set, get) => ({
  config: null,
  loading: false,
  token: localStorage.getItem('admin_token') || null,
  fetchConfig: async () => {
    set({ loading: true });
    try {
      const res = await axios.get('/api/config');
      set({ config: res.data });
      applyTheme(res.data);
    } catch (err) {
      console.error('Failed to load branding:', err);
    } finally {
      set({ loading: false });
    }
  },
  updateConfig: async (newConfig, logoFile) => {
    const formData = new FormData();
    Object.keys(newConfig).forEach(key => {
      formData.append(key, (newConfig as any)[key]);
    });
    if (logoFile) {
      formData.append('logo', logoFile);
    }
    
    const token = get().token;
    const res = await axios.put('/api/config', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.data) {
      const updated = { ...get().config, ...newConfig, logoUrl: res.data.logoUrl || get().config?.logoUrl } as BrandConfig;
      set({ config: updated });
      applyTheme(updated);
    }
  },
  setToken: (token) => {
    if (token) {
      localStorage.setItem('admin_token', token);
    } else {
      localStorage.removeItem('admin_token');
    }
    set({ token });
  },
  logout: () => {
    localStorage.removeItem('admin_token');
    set({ token: null });
  }
}));
