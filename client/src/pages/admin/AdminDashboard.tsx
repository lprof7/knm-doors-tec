import { useEffect, useState } from 'react';
import axios from 'axios';
import { Store, DoorClosed } from 'lucide-react';

export default function AdminDashboard() {
  const [showroomCount, setShowroomCount] = useState(0);
  const [doorCount, setDoorCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get('/api/showrooms'),
      axios.get('/api/doors')
    ])
      .then(([showrooms, doors]) => {
        setShowroomCount(showrooms.data.length);
        setDoorCount(doors.data.length);
        setLoading(false);
      })
      .catch(err => { console.error(err); setLoading(false); });
  }, []);

  if (loading) return <div className="flex justify-center p-12"><div className="spinner" /></div>;

  return (
    <div className="space-y-8 font-sans">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-surface-bright keyline p-6 flex items-center gap-6">
          <div className="p-4 bg-accent/10 text-accent">
            <Store size={28} />
          </div>
          <div>
            <h3 className="text-on-surface-variant text-xs uppercase tracking-wider font-semibold">Total Showrooms</h3>
            <p className="text-3xl text-primary font-bold mt-1">{showroomCount}</p>
          </div>
        </div>

        <div className="bg-surface-bright keyline p-6 flex items-center gap-6">
          <div className="p-4 bg-accent/10 text-accent">
            <DoorClosed size={28} />
          </div>
          <div>
            <h3 className="text-on-surface-variant text-xs uppercase tracking-wider font-semibold">Total Doors</h3>
            <p className="text-3xl text-primary font-bold mt-1">{doorCount}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
