import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Search, ShoppingBag } from 'lucide-react';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'Showrooms', path: '/showrooms' },
    { label: 'Collection', path: '/' },
    { label: 'Visualizer', path: '/visualizer' },
    { label: 'Contact', path: '/contact' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 w-full z-50 bg-surface border-b keyline backdrop-blur-md transition-all duration-300">
      <div className="flex justify-between items-center w-full px-margin-mobile md:px-margin-desktop py-base max-w-[1440px] mx-auto h-16">

        <button
          className="md:hidden text-primary p-1 focus:outline-none"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <Link
          to="/"
          className="font-display text-xl md:text-2xl tracking-tighter text-primary uppercase whitespace-nowrap font-semibold"
        >
          KNM DOORS-TEC
        </Link>

        <div className="hidden md:flex gap-gutter items-center">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`font-sans text-xs uppercase tracking-widest transition-colors duration-300 ${
                isActive(link.path) ? 'text-accent font-semibold' : 'text-on-surface-variant hover:text-accent'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex gap-sm text-on-surface-variant">
          <button className="hover:text-accent transition-all duration-300 p-1">
            <Search size={20} />
          </button>
          <button className="hover:text-accent transition-all duration-300 p-1">
            <ShoppingBag size={20} />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-surface keyline px-margin-mobile py-6 flex flex-col gap-4 shadow-lg animate-fade-in">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileOpen(false)}
              className={`font-sans text-sm uppercase tracking-wider ${isActive(link.path) ? 'text-accent font-semibold' : 'text-primary'}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
