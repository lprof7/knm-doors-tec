import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import axios from 'axios';
import { Showroom } from '../../types';

export default function Showrooms() {
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/showrooms')
      .then(res => { setShowrooms(res.data); setLoading(false); })
      .catch(err => { console.error(err); setLoading(false); });
  }, []);

  const roomTypeMap: Record<string, { type: string; country: string }> = {
    blida: { type: 'Atelier', country: 'Blida · Algérie' },
    msila: { type: 'Gallery', country: "M'Sila · Algérie" },
    oran: { type: 'Flagship', country: 'Oran · Algérie' },
  };

  if (loading) {
    return <div className="min-h-screen flex justify-center items-center"><div className="spinner" /></div>;
  }

  return (
    <div className="w-full min-h-screen bg-surface">
      {/* Hero */}
      <section className="relative bg-primary text-on-primary py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary-container opacity-90" />
        <div className="relative z-10 w-full px-margin-mobile md:px-margin-desktop max-w-[1440px] mx-auto">
          <span className="font-sans text-xs uppercase tracking-widest text-accent font-semibold">Présence Nationale</span>
          <h1 className="font-display text-4xl md:text-6xl font-semibold tracking-tight mt-3">
            World of<br />KNM Doors-Tec
          </h1>
          <p className="font-body text-base md:text-lg text-on-primary/70 mt-6 max-w-2xl">
            Experience the tactile precision of bespoke craftsmanship in our curated gallery spaces across Algeria.
          </p>
        </div>
      </section>

      {/* Showroom Cards */}
      <section className="w-full px-margin-mobile md:px-margin-desktop py-xl max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          {(showrooms.length > 0 ? showrooms.slice(0, 3) : []).map((room) => {
            const meta = roomTypeMap[room.id] || { type: 'Gallery', country: '' };
            return (
            <div key={room.id} className="flex flex-col">
              <div className="aspect-[4/3] bg-surface-container overflow-hidden">
                <img src={room.imageUrl} alt={room.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex items-start gap-4 mt-4">
                <span className="font-sans text-[10px] uppercase tracking-widest text-accent font-semibold whitespace-nowrap">{meta.type}</span>
                <div>
                  <span className="font-sans text-xs uppercase tracking-widest text-on-surface-variant">{meta.country}</span>
                  <h2 className="font-display text-2xl text-primary font-semibold mt-1">{room.name}</h2>
                  <p className="font-body text-sm text-on-surface-variant mt-3 leading-relaxed">
                    {room.address || 'A space dedicated to architectural excellence and bespoke craftsmanship.'}
                  </p>
                  <Link
                    to={`/showrooms/${room.id}`}
                    className="inline-flex items-center gap-1 font-sans text-xs uppercase tracking-widest text-accent font-bold mt-4 hover:text-primary transition-colors"
                  >
                    Explore Location <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
            );
          })}
          {showrooms.length === 0 && (
            <>
              {[
                { name: 'KNM Doors-Tec Blida Showroom', type: 'Atelier', country: 'Blida · Algérie', desc: 'Nestled in the heart of the Mitidja plain, our Blida branch bridges heritage North African aesthetics with modern sculptural forms.' },
                { name: "KNM Doors-Tec M'Sila Gallery", type: 'Gallery', country: "M'Sila · Algérie", desc: 'A tribute to industrial precision. Located in the emerging design district of M\'Sila, this space showcases our most avant-garde door collections.' },
                { name: 'KNM Doors-Tec Oran Flagship', type: 'Flagship', country: 'Oran · Algérie', desc: 'Our premier coastal showroom, housed in a Mediterranean-style structure in Oran. A sanctuary for design lovers in West Algeria.' },
              ].map((item) => (
                <div key={item.name} className="flex flex-col">
                  <div className="aspect-[4/3] bg-surface-container" />
                  <div className="flex items-start gap-4 mt-4">
                    <span className="font-sans text-[10px] uppercase tracking-widest text-accent font-semibold whitespace-nowrap">{item.type}</span>
                    <div>
                      <span className="font-sans text-xs uppercase tracking-widest text-on-surface-variant">{item.country}</span>
                      <h2 className="font-display text-2xl text-primary font-semibold mt-1">{item.name}</h2>
                      <p className="font-body text-sm text-on-surface-variant mt-3 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </section>

      {/* Private Consultations */}
      <section className="w-full bg-surface-dim py-xl">
        <div className="w-full px-margin-mobile md:px-margin-desktop max-w-[1440px] mx-auto text-center">
          <h2 className="font-display text-3xl md:text-4xl text-primary font-semibold">Private Consultations</h2>
          <p className="font-body text-base text-on-surface-variant mt-4 max-w-2xl mx-auto">
            Experience KNM Doors-Tec with an exclusive walkthrough. Our design specialists are available for private appointments at all our showrooms across Algeria.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-primary text-on-primary font-sans text-xs uppercase tracking-widest font-bold py-4 px-8 mt-8 hover:bg-accent hover:text-primary transition-all duration-300"
          >
            Book an Appointment <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
