import { useState, useEffect } from 'react';
import api from '../services/api';
import { Showroom } from '../types';

export function useShowrooms() {
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get('/showrooms')
      .then(res => { setShowrooms(res.data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  return { showrooms, loading, error };
}

export function useShowroom(id?: string) {
  const [showroom, setShowroom] = useState<Showroom | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.get(`/showrooms/${id}`)
      .then(res => { setShowroom(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  return { showroom, loading };
}
