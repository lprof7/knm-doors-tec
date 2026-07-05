import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import axios from 'axios';
import { Door } from '../../types';

export default function DoorDetail() {
  const { id } = useParams<{ id: string }>();
  const [door, setDoor] = useState<Door | null>(null);
  const [relatedDoors, setRelatedDoors] = useState<Door[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    axios.get(`/api/doors/${id}`)
      .then(res => {
        setDoor(res.data);
        return axios.get('/api/doors?featured=true');
      })
      .then(doorsRes => {
        setRelatedDoors(doorsRes.data.filter((d: Door) => d.id !== id).slice(0, 3));
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <div className="min-h-screen flex justify-center items-center"><div className="spinner" /></div>;
  }

  if (!door) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center text-center">
        <h2 className="font-display text-2xl text-primary uppercase">Door Not Found</h2>
        <Link to="/" className="text-accent text-sm mt-4 uppercase tracking-widest font-bold">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-surface">
      {/* Hero */}
      <section className="relative h-[70vh] bg-primary overflow-hidden flex items-end">
        <img
          src={door.imageUrl}
          alt={door.name}
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/40 to-transparent" />
        <div className="relative z-10 w-full px-margin-mobile md:px-margin-desktop py-xl max-w-[1440px] mx-auto text-on-primary">
          <span className="font-sans text-xs uppercase tracking-widest text-accent font-semibold">Limited Heritage Series</span>
          <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-tight mt-2 max-w-2xl">{door.name}</h1>
          <p className="font-body text-base md:text-lg text-on-primary/70 mt-4 max-w-xl">{door.description}</p>
          <div className="flex flex-wrap gap-3 mt-6">
            <span className="font-sans text-xs uppercase tracking-widest bg-accent/20 text-accent px-3 py-1 font-semibold">{door.material}</span>
            <span className="font-sans text-xs uppercase tracking-widest bg-accent/20 text-accent px-3 py-1 font-semibold">{door.hardware}</span>
            <span className="font-sans text-xs uppercase tracking-widest bg-accent/20 text-accent px-3 py-1 font-semibold">Hand-rubbed Oil</span>
          </div>
        </div>
      </section>

      <div className="w-full px-margin-mobile md:px-margin-desktop max-w-[1440px] mx-auto py-xl">
        {/* CTA + Note */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-xl pb-xl keyline">
          <Link
            to={`/visualizer?doorId=${door.id}`}
            className="inline-flex items-center gap-2 bg-primary text-on-primary font-sans text-xs uppercase tracking-widest font-bold py-4 px-8 hover:bg-accent hover:text-primary transition-all duration-300"
          >
            <Eye size={14} />
            Try This Door in Your Space
          </Link>
          <p className="font-sans text-xs text-on-surface-variant italic">* Custom sizing available upon professional consultation.</p>
        </div>

        {/* Architectural Integrity */}
        <h2 className="font-display text-2xl md:text-3xl text-primary font-semibold mb-lg">Architectural Integrity</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-md mb-xl">
          <div className="bg-surface-container p-6">
            <span className="font-sans text-[10px] uppercase tracking-widest text-accent font-semibold">01</span>
            <h3 className="font-display text-lg text-primary font-semibold mt-2">Structure</h3>
            <p className="font-body text-sm text-on-surface-variant mt-2">
              45mm solid core construction with anti-warp tension rods embedded within the {door.material.toLowerCase()} grain.
            </p>
          </div>
          <div className="bg-surface-container p-6">
            <span className="font-sans text-[10px] uppercase tracking-widest text-accent font-semibold">02</span>
            <h3 className="font-display text-lg text-primary font-semibold mt-2">Hardware</h3>
            <p className="font-body text-sm text-on-surface-variant mt-2">
              Signature {door.hardware} pivot hinges, engineered for silent operation up to 250kg.
            </p>
          </div>
          <div className="bg-surface-container p-6">
            <span className="font-sans text-[10px] uppercase tracking-widest text-accent font-semibold">03</span>
            <h3 className="font-display text-lg text-primary font-semibold mt-2">Acoustics</h3>
            <p className="font-body text-sm text-on-surface-variant mt-2">
              Dual-density insulation providing an industry-leading 42dB sound reduction rating.
            </p>
          </div>
        </div>

        {/* Curated Alternatives */}
        {relatedDoors.length > 0 && (
          <>
            <h2 className="font-display text-2xl md:text-3xl text-primary font-semibold mb-lg">Curated Alternatives</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
              {relatedDoors.map((rel) => (
                <Link key={rel.id} to={`/doors/${rel.id}`} className="group">
                  <div className="aspect-[4/5] bg-surface-container overflow-hidden">
                    <img src={rel.imageUrl} alt={rel.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="mt-3">
                    <h3 className="font-display text-sm text-primary font-semibold group-hover:text-accent transition-colors">{rel.name}</h3>
                    <p className="font-sans text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{rel.material}</p>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
