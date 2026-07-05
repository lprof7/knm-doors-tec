export default function Loader({ text }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4">
      <div className="spinner" />
      {text && (
        <p className="font-sans text-xs uppercase tracking-widest text-accent font-semibold animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}
