import { useBrandStore } from '../store/brandStore';

export function useBrandConfig() {
  const { config, loading } = useBrandStore();
  return { config, loading };
}
