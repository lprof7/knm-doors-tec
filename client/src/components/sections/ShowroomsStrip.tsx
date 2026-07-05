import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Showroom } from '../../types';

interface ShowroomsStripProps {
  showrooms: Showroom[];
}

export default function ShowroomsStrip({ showrooms }: ShowroomsStripProps) {
  return (
    <section className="py-xl px-margin-mobile md:px-margin-desktop max-w-[1440px] mx-auto">
      <h2 className="font-display text-3xl md:text-5xl text-walnut mb-lg text-center font-semibold uppercase tracking-wider">
        Our Curated Galleries
      </h2>
      <div className="flex gap-gutter overflow-x-auto pb-4 no-scrollbar">
        {showrooms.map((showroom) => (
          <Link
            to={`/showrooms/${showroom.id}`}
            key={showroom.id}
            className="min-w-[280px] md:min-w-[400px] group flex flex-col gap-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="w-full aspect-[4/5] bg-gray-200 overflow-hidden relative"
            >
              <img
                src={showroom.imageUrl}
                alt={showroom.name}
                className="object-cover w-full h-full transition-transform duration-700 ease-in-out group-hover:scale-105"
              />
            </motion.div>
            <div>
              <h3 className="font-display text-lg md:text-xl text-walnut font-medium">{showroom.name}</h3>
              <p className="font-sans text-xs uppercase tracking-wider text-gray-500">{showroom.region}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
