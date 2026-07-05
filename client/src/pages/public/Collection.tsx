import { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, GitCompareArrows } from 'lucide-react';
import axios from 'axios';
import { Door, Showroom } from '../../types';
import ShaderBackground from '../../components/visualizer/ShaderBackground';
import MonolithPortal from '../../components/visualizer/MonolithPortal';

export default function Collection() {
  const [doors, setDoors] = useState<Door[]>([]);
  const [showrooms, setShowrooms] = useState<Showroom[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    axios.get('/api/doors').then(res => setDoors(res.data)).catch(console.error);
    axios.get('/api/showrooms').then(res => setShowrooms(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    document.querySelectorAll('.fade-up').forEach(el => observerRef.current?.observe(el));
    return () => observerRef.current?.disconnect();
  }, [doors, showrooms]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const onScroll = () => {
      const scrollY = window.pageYOffset;
      const content = hero.querySelector('#hero-content') as HTMLElement;
      if (content) {
        content.style.transform = `translateY(${scrollY * 0.15}px)`;
        content.style.opacity = `${1 - scrollY / 700}`;
      }
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollBy = useCallback((dir: number) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir * 420, behavior: 'smooth' });
    }
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative h-screen w-full flex items-center overflow-hidden bg-primary">
        <ShaderBackground />
        <div className="relative z-10 w-full px-margin-mobile md:px-margin-desktop grid grid-cols-1 md:grid-cols-12 gap-gutter items-center" ref={heroRef}>
          <div className="md:col-span-7 fade-up" id="hero-content">
            <h1 className="font-display text-4xl md:text-7xl lg:text-8xl text-white drop-shadow-2xl mb-6 leading-tight">
              Crafted for <br /><span className="italic font-normal">Permanence.</span>
            </h1>
            <p className="font-body text-base md:text-lg text-white/90 max-w-lg mb-10 drop-shadow-md">
              Where architectural precision meets the soul of high-end timber. Discover the intersection of ancestral craftsmanship and modern structural integrity at KNM Doors-Tec.
            </p>
            <div className="flex gap-4 md:gap-6">
              <a
                href="#collection"
                className="bg-accent text-primary px-8 py-4 font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent/90 transition-all duration-300"
              >
                View Collection
              </a>
              <button className="border border-accent text-accent px-8 py-4 font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent/10 transition-all duration-300">
                The Process
              </button>
            </div>
          </div>
          <div className="md:col-span-5 h-[500px] md:h-[600px] relative fade-up hidden md:block">
            <MonolithPortal />
          </div>
        </div>
      </section>

      {/* Global Showrooms */}
      <section className="py-24 md:py-40 bg-surface">
        <div className="px-margin-mobile md:px-margin-desktop mb-12 flex justify-between items-end fade-up">
          <div>
            <span className="font-sans text-xs uppercase tracking-widest text-accent font-semibold mb-3 block">Immersive Spaces</span>
            <h2 className="font-display text-2xl md:text-4xl text-primary font-semibold">Global Showrooms</h2>
          </div>
          <div className="hidden md:flex gap-3">
            <button onClick={() => scrollBy(-1)} className="w-12 h-12 rounded-full border border-outline text-on-surface-variant flex items-center justify-center hover:bg-primary hover:text-surface transition-all">
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => scrollBy(1)} className="w-12 h-12 rounded-full border border-outline text-on-surface-variant flex items-center justify-center hover:bg-primary hover:text-surface transition-all">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex overflow-x-auto gap-gutter px-margin-mobile md:px-margin-desktop pb-8"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {(showrooms.length > 0 ? showrooms.slice(0, 3) : [
            { id: 'blida', name: 'KNM Doors-Tec Blida Showroom', imageUrl: '/images/showroom-blida.jpg' },
            { id: 'msila', name: "KNM Doors-Tec M'Sila Showroom", imageUrl: '/images/showroom-msila.jpg' },
            { id: 'oran', name: 'KNM Doors-Tec Oran Showroom', imageUrl: '/images/showroom-oran.jpg' },
          ]).map((room, i) => (
            <Link
              key={room.id}
              to={`/showrooms/${room.id}`}
              className={`flex-none w-[320px] md:w-[400px] group fade-up ${i === 1 ? 'reveal-delay-2' : i === 2 ? 'reveal-delay-3' : ''}`}
            >
              <div className="relative overflow-hidden mb-6 transition-all duration-500 group-hover:shadow-[0_0_30px_rgba(238,192,94,0.4)]">
                <div
                  className="aspect-[3/4] bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                  style={{ backgroundImage: `url(${room.imageUrl || '/images/showroom-blida.jpg'})` }}
                />
              </div>
              <h3 className="font-display text-lg md:text-xl text-primary font-semibold mb-1">{room.name}</h3>
              <p className="font-sans text-[10px] uppercase tracking-widest text-on-surface-variant">
                {room.id === 'blida' ? 'Regional Atelier' : room.id === 'msila' ? 'Central Gallery' : 'West Flagship'}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Signature Masterpieces */}
      <section id="collection" className="bg-surface-dim py-24 md:py-40">
        <div className="px-margin-mobile md:px-margin-desktop grid grid-cols-1 md:grid-cols-12 gap-gutter mb-16 fade-up">
          <div className="md:col-span-6">
            <span className="font-sans text-xs uppercase tracking-widest text-accent font-semibold mb-4 block">The Heritage Collection</span>
            <h2 className="font-display text-2xl md:text-4xl text-primary font-semibold">Signature Masterpieces</h2>
          </div>
          <div className="md:col-span-5 md:col-start-8">
            <p className="font-body text-base text-on-surface-variant">
              Each piece in our signature collection is a testament to the dialog between raw nature and human engineering. These are not merely doors; they are thresholds to a different standard of living, curated by KNM Doors-Tec.
            </p>
          </div>
        </div>

        <div className="px-margin-mobile md:px-margin-desktop grid grid-cols-1 md:grid-cols-2 gap-y-24 gap-x-gutter">
          {doors.map((door, i) => (
            <Link
              key={door.id}
              to={`/doors/${door.id}`}
              className={`fade-up group ${i % 2 === 1 ? 'mt-0 md:mt-32' : ''}`}
            >
              <div className="relative overflow-hidden mb-8">
                <img
                  src={door.imageUrl}
                  alt={door.name}
                  className="w-full h-auto grayscale hover:grayscale-0 transition-all duration-700"
                />
                <div className="absolute inset-0 bg-primary/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                  <span className="bg-accent text-primary px-6 py-3 font-sans text-xs uppercase tracking-widest font-bold border border-accent hover:bg-transparent hover:text-accent transition-all duration-300">
                    Discover Details <ArrowRight size={12} className="inline ml-1" />
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-display text-lg md:text-xl text-primary font-semibold">{door.name}</h4>
                  <p className="font-sans text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{door.material}</p>
                </div>
                {door.price && (
                  <span className="font-body text-lg text-accent">{door.price}</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* AI Visualizer Teaser */}
      <section className="bg-primary text-on-primary py-24 md:py-40 overflow-hidden">
        <div className="px-margin-mobile md:px-margin-desktop grid grid-cols-1 md:grid-cols-2 items-center gap-12 md:gap-24">
          <div className="relative fade-up h-[400px] md:h-[600px] group overflow-hidden border border-on-primary/20">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: "url('/images/visualizer-before-after.jpg')" }}
            />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-0.5 bg-accent/50 h-full relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-accent flex items-center justify-center text-primary shadow-xl">
                  <GitCompareArrows size={20} />
                </div>
              </div>
            </div>
          </div>
          <div className="fade-up">
            <span className="font-sans text-xs uppercase tracking-widest text-accent font-semibold mb-6 block">KNM Vision™ AI</span>
            <h2 className="font-display text-2xl md:text-4xl text-surface-container-lowest font-semibold mb-8">Envision Your Space in Ultra-High Definition</h2>
            <p className="font-body text-base md:text-lg text-on-primary/70 mb-12">
              Our proprietary neural engine allows you to upload a photograph of your home and instantly render KNM Doors-Tec architectural pieces within your space. Experience the weight and texture of our collection before the first cut is made.
            </p>
            <Link
              to="/visualizer"
              className="inline-flex items-center gap-3 bg-accent text-primary px-10 py-5 font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent/90 transition-all duration-300"
            >
              Launch AI Visualizer
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        .fade-up {
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
        .fade-up.visible {
          opacity: 1;
          transform: translateY(0);
        }
        .reveal-delay-2 { transition-delay: 300ms; }
        .reveal-delay-3 { transition-delay: 500ms; }
      `}</style>
    </div>
  );
}
