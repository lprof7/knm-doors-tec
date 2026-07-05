import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Showroom, Door } from '../../types';

export default function ShowroomDetail() {
  const { id } = useParams<{ id: string }>();
  const [showroom, setShowroom] = useState<Showroom | null>(null);
  const [doors, setDoors] = useState<Door[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get(`/api/showrooms/${id}`),
      axios.get(`/api/doors?showroomId=${id}`)
    ])
      .then(([showroomRes, doorsRes]) => {
        setShowroom(showroomRes.data);
        setDoors(doorsRes.data);
        setLoading(false);
      })
      .catch(err => { console.error(err); setLoading(false); });
  }, [id]);

  if (loading) {
    return <div className="min-h-screen flex justify-center items-center"><div className="spinner" /></div>;
  }

  if (!showroom) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center text-center">
        <h2 className="font-display text-2xl text-primary uppercase">Showroom Not Found</h2>
        <Link to="/showrooms" className="text-accent text-sm mt-4 uppercase tracking-widest font-bold">Back to Showrooms</Link>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-surface">
      {/* Hero Banner */}
      <section className="relative h-[60vh] bg-primary overflow-hidden flex items-end">
        <img
          src={showroom.imageUrl}
          alt={showroom.name}
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/40 to-transparent" />
        <div className="relative z-10 w-full px-margin-mobile md:px-margin-desktop py-lg max-w-[1440px] mx-auto text-on-primary">
          <span className="font-sans text-xs uppercase tracking-widest text-accent font-semibold">{showroom.region}</span>
          <h1 className="font-display text-3xl md:text-5xl font-semibold tracking-tight mt-2">{showroom.name}</h1>
          <p className="font-body text-sm text-on-primary/70 mt-2 max-w-lg">{showroom.address}</p>
        </div>
      </section>

      {/* Door Grid */}
      <section className="w-full px-margin-mobile md:px-margin-desktop py-xl max-w-[1440px] mx-auto">
        <h2 className="font-display text-2xl md:text-4xl text-primary font-semibold mb-lg">Gallery Collection</h2>
        {doors.length === 0 ? (
          <p className="text-on-surface-variant font-body">No products listed for this gallery yet. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
            {doors.map((door) => (
              <Link
                to={`/doors/${door.id}`}
                key={door.id}
                className="group"
              >
                <div className="aspect-[4/5] bg-surface-container overflow-hidden">
                  <img
                    src={door.imageUrl}
                    alt={door.name}
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3">
                  <h3 className="font-display text-lg text-primary font-semibold group-hover:text-accent transition-colors">{door.name}</h3>
                  <p className="font-sans text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{door.material}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
