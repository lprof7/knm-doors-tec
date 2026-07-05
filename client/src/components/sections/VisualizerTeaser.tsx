import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function VisualizerTeaser() {
  return (
    <section className="py-xl px-margin-mobile md:px-margin-desktop max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-lg items-center">
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="font-display text-3xl md:text-5xl text-walnut mb-md font-semibold uppercase tracking-wider">
          AI Space Architect
        </h2>
        <p className="font-body text-gray-600 mb-6 leading-relaxed">
          Instantly composite our artisan wooden doors directly onto your home doorways using advanced Generative AI. Witness the transformation before fabrication begins.
        </p>
        <Link
          to="/visualizer"
          className="inline-block bg-walnut text-ivory uppercase tracking-widest text-xs font-sans font-bold px-8 py-4 hover:bg-accent hover:text-walnut transition-all duration-300"
        >
          Launch Visualizer
        </Link>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, x: 24 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        className="w-full aspect-video bg-gray-200 relative overflow-hidden shadow-xl border border-gray-200"
      >
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCS2QYGpUKu-yo4AC8eKEvNOV_3RCTnBkLYXlbJq15TI7UXpXgfqucYAKN9WZjPFDnlzKVf19ZJJavSI_z7ub313p2w7FJYeRAMpdpoYPMnmELlpKIalHOALE-FiQ9TEnmfmmc0YawkQG_uVADvFZP3LtzIWZOd-nfPl51oIznJfgMNmF8ibXdDmMGXSFW4cgHiy0BnxbFEz4nBFHXotafJORI1MZ6ZVKRvqdnifogIu6H5JZB7PIRpGQ"
          alt="Before After Door Visualizer Teaser"
          className="object-cover w-full h-full"
        />
        <div className="absolute bottom-4 right-4 bg-walnut/80 text-white font-sans text-xs uppercase px-3 py-1 tracking-widest">
          Visualizer Simulation
        </div>
      </motion.div>
    </section>
  );
}
