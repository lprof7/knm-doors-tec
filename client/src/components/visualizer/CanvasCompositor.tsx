import { useRef, useState, useEffect, useCallback } from 'react';
import { Door } from '../../types';

interface CanvasCompositorProps {
  roomImageBase64: string;
  door: Door;
  onComplete: (resultBase64: string) => void;
  onBack: () => void;
}

export default function CanvasCompositor({ roomImageBase64, door, onComplete, onBack }: CanvasCompositorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const doorRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [scale, setScale] = useState(0.3);
  const [opacity, setOpacity] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0, posX: 0, posY: 0 });

  const roomImgRef = useRef<HTMLImageElement | null>(null);
  const doorImgRef = useRef<HTMLImageElement | null>(null);
  const [imagesLoaded, setImagesLoaded] = useState(false);

  useEffect(() => {
    let loaded = 0;
    const check = () => { loaded++; if (loaded >= 2) setImagesLoaded(true); };

    const room = new Image();
    room.onload = check;
    room.src = roomImageBase64;
    roomImgRef.current = room;

    const d = new Image();
    d.crossOrigin = 'anonymous';
    d.onload = check;
    d.src = door.imageUrl;
    doorImgRef.current = d;
  }, [roomImageBase64, door.imageUrl]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragOrigin({ x: e.clientX, y: e.clientY, posX: pos.x, posY: pos.y });
  }, [pos]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragOrigin.x;
    const dy = e.clientY - dragOrigin.y;
    setPos({ x: dragOrigin.posX + dx, y: dragOrigin.posY + dy });
  }, [isDragging, dragOrigin]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleComposite = useCallback(() => {
    const room = roomImgRef.current;
    const doorImg = doorImgRef.current;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!room || !doorImg || !canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const cw = room.naturalWidth;
    const ch = room.naturalHeight;
    const ratioX = cw / rect.width;
    const ratioY = ch / rect.height;

    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(room, 0, 0, cw, ch);

    const doorW = doorImg.naturalWidth * scale * ratioX;
    const doorH = doorImg.naturalHeight * scale * ratioY;
    ctx.globalAlpha = opacity;
    ctx.drawImage(doorImg, pos.x * ratioX, pos.y * ratioY, doorW, doorH);
    ctx.globalAlpha = 1;

    onComplete(canvas.toDataURL('image/jpeg', 0.95));
  }, [scale, opacity, pos, onComplete]);

  return (
    <div className="w-full max-w-4xl bg-white p-6 shadow-md animate-fade-in flex flex-col">
      <h3 className="font-display text-lg text-walnut uppercase font-bold mb-1">Manual Compositing</h3>
      <p className="font-body text-sm text-gray-500 mb-4">
        Drag the door overlay to position it over your doorway. Adjust size and opacity with sliders.
      </p>

      <div
        ref={containerRef}
        className="relative w-full overflow-hidden bg-gray-100 border border-gray-200"
        style={{ aspectRatio: '16/10', userSelect: 'none' }}
      >
        <img
          src={roomImageBase64}
          alt="Room"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          draggable={false}
        />
        {imagesLoaded && (
          <div
            ref={doorRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{
              position: 'absolute',
              left: pos.x,
              top: pos.y,
              width: `${scale * 100}%`,
              opacity,
              cursor: isDragging ? 'grabbing' : 'grab',
              transform: 'translate(-50%, -50%)',
              transition: isDragging ? 'none' : 'opacity 0.2s',
            }}
            draggable={false}
          >
            <img
              src={door.imageUrl}
              alt={door.name}
              className="w-full h-auto pointer-events-none select-none"
              draggable={false}
              style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.25)' }}
            />
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-walnut text-white font-sans text-[9px] px-2 py-0.5 whitespace-nowrap font-semibold">
              {door.name}
            </div>
          </div>
        )}
        {!imagesLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="spinner" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6 mt-4">
        <div>
          <label className="font-sans text-xs text-gray-500 flex justify-between">
            <span>Scale</span>
            <span className="font-bold text-walnut">{Math.round(scale * 100)}%</span>
          </label>
          <input
            type="range" min="0.05" max="1.5" step="0.01" value={scale}
            onChange={e => setScale(Number(e.target.value))}
            className="w-full accent-walnut"
          />
        </div>
        <div>
          <label className="font-sans text-xs text-gray-500 flex justify-between">
            <span>Opacity</span>
            <span className="font-bold text-walnut">{Math.round(opacity * 100)}%</span>
          </label>
          <input
            type="range" min="0.1" max="1" step="0.01" value={opacity}
            onChange={e => setOpacity(Number(e.target.value))}
            className="w-full accent-walnut"
          />
        </div>
      </div>

      <div className="flex gap-4 mt-6 justify-center">
        <button
          onClick={handleComposite}
          disabled={!imagesLoaded}
          className="bg-walnut text-ivory py-3 px-8 font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent hover:text-walnut transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Composite &amp; Preview Result
        </button>
        <button
          onClick={onBack}
          className="py-3 px-8 border border-gray-300 font-sans text-xs uppercase tracking-widest font-bold text-gray-600 hover:bg-gray-50 transition-all duration-300"
        >
          Back
        </button>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
