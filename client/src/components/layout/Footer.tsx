import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-primary text-on-primary w-full mt-auto">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-lg w-full px-margin-mobile md:px-margin-desktop py-xl max-w-[1440px] mx-auto">
        <div className="md:col-span-1 flex flex-col gap-sm">
          <Link to="/" className="font-display text-2xl tracking-tighter uppercase font-semibold text-accent">
            KNM
          </Link>
          <p className="font-body text-sm text-on-primary/60 max-w-xs mt-2">
            Curating the world's most exclusive architectural portals since 1924.
          </p>
        </div>

        <div className="md:col-span-2 grid grid-cols-2 gap-md">
          <div className="flex flex-col gap-3">
            <span className="font-sans text-xs uppercase tracking-widest text-accent font-semibold">Directory</span>
            <Link to="/showrooms" className="font-sans text-xs text-on-primary/60 hover:text-accent transition-colors duration-300">Showroom Directory</Link>
            <Link to="/visualizer" className="font-sans text-xs text-on-primary/60 hover:text-accent transition-colors duration-300">Visualizer</Link>
            <Link to="/" className="font-sans text-xs text-on-primary/60 hover:text-accent transition-colors duration-300">Collection</Link>
          </div>
          <div className="flex flex-col gap-3">
            <span className="font-sans text-xs uppercase tracking-widest text-accent font-semibold">Heritage</span>
            <span className="font-sans text-xs text-on-primary/60">Craftsmanship</span>
            <span className="font-sans text-xs text-on-primary/60">Sustainability</span>
            <span className="font-sans text-xs text-on-primary/60">Privacy Policy</span>
          </div>
        </div>

        <div className="md:col-span-1 flex flex-col gap-3">
          <span className="font-sans text-xs uppercase tracking-widest text-accent font-semibold">Contact</span>
          <p className="font-sans text-xs text-on-primary/60">Route de Boufarik</p>
          <p className="font-sans text-xs text-on-primary/60">Blida 09000, Algérie</p>
          <p className="font-sans text-xs text-on-primary/60">contact@knmdoors-tec.dz</p>
        </div>
      </div>
      <div className="border-t border-on-primary/10 py-6 text-center text-xs text-on-primary/40 font-sans">
        © {new Date().getFullYear()} KNM Doors-Tec. All Rights Reserved.
      </div>
    </footer>
  );
}
