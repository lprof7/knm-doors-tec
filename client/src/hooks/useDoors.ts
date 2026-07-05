import { useState, useEffect } from 'react';
import api from '../services/api';
import { Door } from '../types';

export function useDoors(showroomId?: string) {
  const [doors, setDoors] = useState<Door[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = showroomId ? { showroomId } : {};
    api.get('/doors', { params })
      .then(res => { setDoors(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [showroomId]);

  return { doors, loading };
}

export function useFeaturedDoors() {
  return useDoors();
}

export function useDoor(id?: string) {
  const [door, setDoor] = useState<Door | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.get(`/doors/${id}`)
      .then(res => { setDoor(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  return { door, loading };
}
