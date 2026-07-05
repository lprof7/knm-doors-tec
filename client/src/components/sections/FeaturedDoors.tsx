import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Door } from '../../types';

interface FeaturedDoorsProps {
  doors: Door[];
}

export default function FeaturedDoors({ doors }: FeaturedDoorsProps) {
  return (
    <section className="py-xl bg-walnut text-ivory">
      <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-desktop">
        <h2 className="font-display text-3xl md:text-5xl text-accent mb-lg text-center font-semibold uppercase tracking-wider">
          Featured Masterpieces
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          {doors.map((door, index) => (
            <motion.div
              key={door.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
            >
              <Link to={`/doors/${door.id}`} className="group flex flex-col gap-4">
                <div className="w-full aspect-[4/5] bg-gray-900 overflow-hidden relative border border-white/10">
                  <img
                    src={door.imageUrl}
                    alt={door.name}
                    className="object-cover w-full h-full transition-transform duration-700 ease-in-out group-hover:scale-105"
                  />
                </div>
                <div>
                  <h3 className="font-display text-lg text-accent font-semibold">{door.name}</h3>
                  <p className="font-sans text-xs text-gray-400 uppercase tracking-widest">{door.material}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
