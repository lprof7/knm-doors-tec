export default function Contact() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface">
      <div className="text-center px-margin-mobile">
        <h1 className="font-display text-4xl md:text-5xl text-primary font-semibold">Contact</h1>
        <p className="font-body text-base text-on-surface-variant mt-4 max-w-md mx-auto">
          Reach out to our atelier for private consultations and inquiries.
        </p>
        <div className="mt-8 space-y-2 font-sans text-sm text-on-surface-variant">
          <p>Route de Boufarik, Blida 09000, Algérie</p>
          <p>+213 (0) 558 92 17 40</p>
          <p>contact@knmdoors-tec.dz</p>
        </div>
      </div>
    </div>
  );
}
