import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Upload, DoorOpen, ArrowUpDown } from 'lucide-react';
import axios from 'axios';
import { Showroom, Door } from '../../types';

export default function Home() {
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const [featuredDoors, setFeaturedDoors] = useState<Door[]>([]);

  useEffect(() => {
    axios.get('/api/showrooms').then(res => setShowrooms(res.data)).catch(console.error);
    axios.get('/api/doors?featured=true').then(res => setFeaturedDoors(res.data)).catch(console.error);
  }, []);

  const signatureDoors = featuredDoors.slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[80vh] flex items-center bg-primary text-on-primary overflow-hidden">
        <img src="/images/hero-door.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-primary-container/80" />
        <div className="relative z-10 w-full px-margin-mobile md:px-margin-desktop max-w-[1440px] mx-auto py-24 md:py-36">
          <h1 className="font-display text-4xl md:text-7xl leading-tight md:leading-[80px] tracking-tighter font-semibold max-w-3xl">
            Crafted for<br />Permanence
          </h1>
          <div className="flex flex-col sm:flex-row gap-4 mt-10">
            <Link
              to="/collection"
              className="inline-flex items-center gap-2 bg-accent text-primary font-sans text-xs uppercase tracking-widest font-bold py-4 px-8 hover:bg-accent/90 transition-all duration-300"
            >
              Explore Collection
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/visualizer"
              className="inline-flex items-center gap-2 border border-on-primary/30 text-on-primary font-sans text-xs uppercase tracking-widest font-bold py-4 px-8 hover:bg-on-primary/10 transition-all duration-300"
            >
              <DoorOpen size={14} />
              Try Door Visualizer
            </Link>
          </div>
        </div>
      </section>

      {/* Decorative Divider */}
      <div className="flex justify-center py-8 text-on-surface-variant/20">
        <ArrowUpDown size={32} strokeWidth={1} />
      </div>

      {/* Our Showrooms */}
      <section className="w-full px-margin-mobile md:px-margin-desktop py-xl max-w-[1440px] mx-auto">
        <h2 className="font-display text-2xl md:text-4xl text-primary font-semibold mb-2">Our Showrooms</h2>
        <p className="font-body text-on-surface-variant text-base md:text-lg mb-xl max-w-2xl">
          Discover our curated gallery spaces across Algeria, where heritage North African aesthetics meet modern architectural precision.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
          {showrooms.length > 0 ? (
            showrooms.slice(0, 3).map((room) => (
              <Link
                key={room.id}
                to={`/showrooms/${room.id}`}
                className="group bg-surface-bright"
              >
                <div className="aspect-[4/3] bg-surface-container overflow-hidden">
                  <img
                    src={room.imageUrl || '/placeholder.jpg'}
                    alt={room.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 keyline border-t-0">
                  <h3 className="font-display text-lg text-primary font-semibold">{room.name}</h3>
                  <p className="font-sans text-xs uppercase tracking-widest text-on-surface-variant mt-1">{room.region}</p>
                </div>
              </Link>
            ))
          ) : (
            <>
              {[
                { name: 'KNM Doors-Tec Blida', region: 'Route de Boufarik', img: '/images/showroom-blida.jpg' },
                { name: "KNM Doors-Tec M'Sila", region: 'Cité des 1700 Logements', img: '/images/showroom-msila.jpg' },
                { name: 'KNM Doors-Tec Oran', region: 'Boulevard de l\'Indépendance', img: '/images/showroom-oran.jpg' },
              ].map((item) => (
                <div key={item.name} className="group bg-surface-bright">
                  <div className="aspect-[4/3] bg-surface-container overflow-hidden">
                    <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4 keyline border-t-0">
                    <h3 className="font-display text-lg text-primary font-semibold">{item.name}</h3>
                    <p className="font-sans text-xs uppercase tracking-widest text-on-surface-variant mt-1">{item.region}</p>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </section>

      {/* Signature Doors */}
      <section className="w-full bg-surface-dim py-xl">
        <div className="w-full px-margin-mobile md:px-margin-desktop max-w-[1440px] mx-auto">
          <h2 className="font-display text-2xl md:text-4xl text-primary font-semibold mb-xl">Signature Doors</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
            {signatureDoors.length > 0 ? (
              signatureDoors.map((door) => (
                <Link
                  key={door.id}
                  to={`/doors/${door.id}`}
                  className="group"
                >
                  <div className="aspect-[4/5] bg-surface-container overflow-hidden">
                    <img
                      src={door.imageUrl}
                      alt={door.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-3">
                    <h3 className="font-display text-sm text-primary font-semibold group-hover:text-accent transition-colors">{door.name}</h3>
                    <p className="font-sans text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{door.material}</p>
                  </div>
                </Link>
              ))
            ) : (
              <>
                {['The Heritage Walnut', 'The Milanese Steel', 'Brass Escutcheon', 'Invisible Frame'].map((name) => (
                  <div key={name} className="group">
                    <div className="aspect-[4/5] bg-surface-container" />
                    <div className="mt-3">
                      <h3 className="font-display text-sm text-primary font-semibold">{name}</h3>
                      <p className="font-sans text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">Solid Core</p>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Envision the Perfect Entrance */}
      <section className="relative w-full bg-primary text-on-primary py-24 md:py-32">
        <div className="w-full px-margin-mobile md:px-margin-desktop max-w-[1440px] mx-auto text-center">
          <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-tight">
            Envision the<br />Perfect Entrance
          </h2>
          <p className="font-body text-base md:text-lg text-on-primary/70 mt-6 max-w-2xl mx-auto">
            Upload a photo of your home and see our signature collections rendered in perfect architectural harmony before you commission a build.
          </p>
          <div className="flex items-center justify-center gap-4 mt-10">
            <Link
              to="/visualizer"
              className="inline-flex items-center gap-2 bg-accent text-primary font-sans text-xs uppercase tracking-widest font-bold py-4 px-8 hover:bg-accent/90 transition-all duration-300"
            >
              <Upload size={14} />
              Try the Visualizer
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
