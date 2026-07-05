import { useEffect, useState, useRef, useCallback } from 'react';
import { composeDoorWithPuter } from '../../services/puter.service';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Download, RefreshCw, AlertCircle, Edit, Upload, Move, UnfoldHorizontal, ArrowRight } from 'lucide-react';
import { useVisualizerStore } from '../../store/visualizerStore';
import { Door } from '../../types';
import CanvasCompositor from '../../components/visualizer/CanvasCompositor';

export default function Visualizer() {
  const [searchParams] = useSearchParams();
  const targetDoorId = searchParams.get('doorId');
  const [doors, setDoors] = useState<Door[]>([]);
  const [doorsLoading, setDoorsLoading] = useState(true);
  const [showOriginal, setShowOriginal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const {
    currentState,
    selectedDoor,
    roomImageBase64,
    resultImage,
    errorMessage,
    selectDoor,
    uploadRoomImage,
    setResult,
    startManual,
    reset,
  } = useVisualizerStore();

  useEffect(() => {
    setDoorsLoading(true);
    axios.get('/api/doors')
      .then(res => {
        setDoors(res.data);
        setDoorsLoading(false);
        if (targetDoorId) {
          const found = res.data.find((d: Door) => d.id === targetDoorId);
          if (found) selectDoor(found);
        }
      })
      .catch(err => { console.error(err); setDoorsLoading(false); });
  }, [targetDoorId, selectDoor]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { alert('File size exceeds 10MB limit.'); return; }
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) { alert('Please upload a JPG, PNG, or WEBP image.'); return; }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') uploadRoomImage(reader.result);
    };
    reader.readAsDataURL(file);
  }, [uploadRoomImage]);

  const triggerUploadClick = useCallback(() => { fileInputRef.current?.click(); }, []);

  useEffect(() => {
    const dropZone = dropRef.current;
    if (!dropZone) return;
    const handleDragOver = (e: DragEvent) => { e.preventDefault(); e.stopPropagation(); dropZone.classList.add('border-accent'); };
    const handleDragLeave = (e: DragEvent) => { e.preventDefault(); e.stopPropagation(); dropZone.classList.remove('border-accent'); };
    const handleDrop = (e: DragEvent) => {
      e.preventDefault(); e.stopPropagation(); dropZone.classList.remove('border-accent');
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      if (file.size > 10 * 1024 * 1024) { alert('File size exceeds 10MB limit.'); return; }
      const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) { alert('Please upload a JPG, PNG, or WEBP image.'); return; }
      const reader = new FileReader();
      reader.onloadend = () => { if (typeof reader.result === 'string') uploadRoomImage(reader.result); };
      reader.readAsDataURL(file);
    };
    dropZone.addEventListener('dragover', handleDragOver);
    dropZone.addEventListener('dragleave', handleDragLeave);
    dropZone.addEventListener('drop', handleDrop);
    return () => {
      dropZone.removeEventListener('dragover', handleDragOver);
      dropZone.removeEventListener('dragleave', handleDragLeave);
      dropZone.removeEventListener('drop', handleDrop);
    };
  }, [uploadRoomImage]);

  useEffect(() => {
    if (window.puter) {
      window.puter.apiKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6InYyIn0.eyJ0IjoidCIsInYiOiIyIiwidG9rZW5fdWlkIjoiNWI1MTIxOTktYWRiNC00ZWQwLThkY2UtMTc3NjgyZDQwZjljIiwidXUiOiIreUhyVk43c1JuUy93djU2NXd4YUtBPT0iLCJzdSI6ImFTQ0k3VWEvU1lPOXNzdXdDclhWbnc9PSIsImFpIjoiK3lIclZON3NSblMvd3Y1NjV3eGFLQT09IiwiZnVsbF9hY2Nlc3MiOnRydWUsImlhdCI6MTc4MzE3MDczN30.xwdyKfAwWdGMesP5erkAFV6qp5grQMj3cTIVQaoM5JI";
    }
  }, []);

  const handleCompose = useCallback(async () => {
    if (!selectedDoor || !roomImageBase64) return;
    useVisualizerStore.setState({ currentState: 'processing', errorMessage: null });
    try {
      const resultSrc = await composeDoorWithPuter(roomImageBase64, selectedDoor.name);
      setResult(resultSrc);
    } catch (err: any) {
      useVisualizerStore.setState({ currentState: 'error', errorMessage: err.message });
    }
  }, [selectedDoor, roomImageBase64, setResult]);

  const handleDownload = useCallback(() => {
    if (!resultImage) return;
    const ext = resultImage.startsWith('data:image/svg') ? 'svg' : resultImage.startsWith('data:image/png') ? 'png' : 'jpg';
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `knm-doors-tec-${selectedDoor?.name?.replace(/\s+/g, '-').toLowerCase() || 'visualization'}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [resultImage, selectedDoor]);

  const handleReset = useCallback(() => { reset(); }, [reset]);
  const handleSelectDoor = useCallback((door: Door) => { selectDoor(door); }, [selectDoor]);
  const handleChangeSelection = useCallback(() => { selectDoor(null); }, [selectDoor]);
  const handleRetry = useCallback(() => { handleCompose(); }, [handleCompose]);

  return (
    <div className="w-full min-h-screen bg-surface flex flex-col md:flex-row pt-16">
      <aside className="w-full md:w-1/4 p-margin-mobile md:p-margin-desktop keyline md:border-r-0 bg-surface-container flex flex-col">
        {currentState !== 'idle' && (
          <span className="font-sans text-[10px] uppercase tracking-widest text-accent font-semibold mb-4">Step 01 / Configuration</span>
        )}
        {selectedDoor ? (
          <div className="flex flex-col h-full">
            <span className="font-sans text-[10px] uppercase text-on-surface-variant tracking-widest font-semibold">Selected Model</span>
            <h1 className="font-display text-2xl text-primary font-semibold mt-1 mb-4">{selectedDoor.name}</h1>
            <div className="w-full aspect-[4/5] bg-surface-container-high overflow-hidden relative mb-4">
              <img src={selectedDoor.imageUrl} alt={selectedDoor.name} className="object-cover w-full h-full" />
            </div>
            <div className="space-y-2 font-sans text-xs keyline pt-4">
              <div className="flex justify-between py-1 keyline border-t-0">
                <span className="text-on-surface-variant">Material</span>
                <span className="text-primary font-bold">{selectedDoor.material}</span>
              </div>
              <div className="flex justify-between py-1 keyline border-t-0">
                <span className="text-on-surface-variant">Finish</span>
                <span className="text-primary font-bold">Satin Oil</span>
              </div>
              <div className="flex justify-between py-1 keyline border-t-0">
                <span className="text-on-surface-variant">Hardware</span>
                <span className="text-primary font-bold">{selectedDoor.hardware}</span>
              </div>
            </div>
            <button
              onClick={handleChangeSelection}
              className="mt-8 py-3 px-4 border border-accent text-accent font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent/10 transition-colors duration-300 flex items-center justify-center gap-2"
            >
              <Edit size={14} />
              Change Model
            </button>
          </div>
        ) : currentState !== 'idle' ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-8">
            <span className="font-display text-lg text-primary font-medium">No Door Selected</span>
            <p className="font-sans text-xs text-on-surface-variant mt-2">Please choose a door from the catalog.</p>
          </div>
        ) : null}
      </aside>

      <section className="w-full md:w-3/4 p-margin-mobile md:p-margin-desktop bg-surface flex flex-col justify-center items-center min-h-[600px]">
        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/jpeg,image/png,image/webp" className="hidden" />

        {currentState === 'idle' && (
          <div className="w-full max-w-4xl">
            <h2 className="font-display text-2xl md:text-3xl text-primary font-semibold mb-6 text-center">Select a Door to Visualize</h2>
            {doorsLoading ? (
              <div className="flex justify-center py-12"><div className="spinner" /></div>
            ) : doors.length === 0 ? (
              <p className="text-center text-on-surface-variant font-body">No doors available. Please check back later.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {doors.map((door) => (
                  <div
                    key={door.id}
                    onClick={() => handleSelectDoor(door)}
                    className="bg-surface-bright p-3 flex flex-col cursor-pointer hover:bg-surface-container transition-all duration-300 group"
                  >
                    <div className="w-full aspect-[4/5] bg-surface-container overflow-hidden relative mb-2">
                      <img src={door.imageUrl} alt={door.name} className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    <h3 className="font-display text-sm text-primary font-semibold group-hover:text-accent transition-colors">{door.name}</h3>
                    <p className="font-sans text-[10px] uppercase text-on-surface-variant mt-1">{door.material}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentState === 'door_selected' && (
          <div
            ref={dropRef}
            onClick={triggerUploadClick}
            className="w-full max-w-xl bg-surface-bright p-12 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-surface-container transition-colors duration-300 gold-dash-border"
          >
            <div className="w-16 h-16 bg-surface-container flex items-center justify-center mb-4 text-accent">
              <Upload size={28} />
            </div>
            <h3 className="font-display text-xl text-primary font-semibold mb-2">Upload Your Space</h3>
            <p className="font-body text-sm text-on-surface-variant mb-6 max-w-sm">
              Our proprietary AI will analyze your architecture to perfectly composite your selected door into your home.
            </p>
            <button className="bg-primary text-on-primary py-3 px-8 font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent hover:text-primary transition-all duration-300">
              Select Photo
            </button>
          </div>
        )}

        {currentState === 'image_uploaded' && roomImageBase64 && (
          <div className="w-full max-w-2xl bg-surface-bright p-6 flex flex-col items-center animate-fade-in">
            <h3 className="font-sans text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold mb-2">Step 02 / Upload</h3>
            <h2 className="font-display text-lg text-primary font-semibold mb-4">Preview of Your Space</h2>
            <div className="w-full relative aspect-video bg-surface-container overflow-hidden mb-6">
              <img src={roomImageBase64} alt="Room upload preview" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={handleCompose} className="bg-primary text-on-primary py-3 px-8 font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent hover:text-primary transition-all duration-300 flex items-center gap-2">
                <RefreshCw size={14} className="animate-spin-slow" />
                AI Compositing
              </button>
              <button onClick={startManual} className="py-3 px-8 border border-accent text-accent font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent/10 transition-all duration-300 flex items-center gap-2">
                <Move size={14} />
                Manual Compositing
              </button>
              <button onClick={triggerUploadClick} className="py-3 px-8 keyline font-sans text-xs uppercase tracking-widest font-bold text-on-surface-variant hover:bg-surface-container transition-all duration-300">
                Change Photo
              </button>
            </div>
          </div>
        )}

        {currentState === 'processing' && (
          <div className="relative w-full max-w-2xl bg-surface-bright overflow-hidden">
            {roomImageBase64 && (
              <div className="absolute inset-0">
                <img src={roomImageBase64} alt="" className="w-full h-full object-cover opacity-20 blur-sm" />
              </div>
            )}
            <div className="relative z-10 flex flex-col items-center justify-center text-center px-8 py-16 md:py-24">
              <div className="relative mb-8">
                <div className="w-20 h-20 rounded-full border-4 border-accent/20 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full border-2 border-accent border-t-transparent animate-spin" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-accent/10 rounded-full animate-ping" />
              </div>
              <h3 className="font-display text-2xl text-primary font-semibold animate-pulse-soft">Compositing Your Door...</h3>
              <p className="font-sans text-xs uppercase tracking-widest text-accent mt-3 font-semibold">Neural rendering in progress</p>
              <div className="w-48 h-1 bg-accent/20 rounded-full mt-8 overflow-hidden">
                <div className="h-full w-full bg-accent rounded-full animate-progress" />
              </div>
              <p className="font-sans text-[10px] text-on-surface-variant mt-6 max-w-xs">FLUX.1 Kontext Pro is processing your image. This may take up to 30 seconds.</p>
            </div>
          </div>
        )}

        {currentState === 'result' && resultImage && (
          <div className="w-full max-w-2xl bg-surface-bright p-6 flex flex-col items-center animate-fade-in">
            <h2 className="font-display text-lg text-primary font-semibold mb-4">High-Fidelity Render</h2>
            <div className="w-full relative bg-surface-container overflow-hidden mb-4">
              <img
                src={showOriginal && roomImageBase64 ? roomImageBase64 : resultImage}
                alt={showOriginal ? "Original" : "Visualization result"}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 right-4 bg-primary/80 text-on-primary font-sans text-[10px] uppercase px-3 py-1 tracking-widest font-semibold">
                {showOriginal ? 'Original' : 'Render'}
              </div>
            </div>
            <button
              onClick={() => setShowOriginal(!showOriginal)}
              className="flex items-center gap-2 font-sans text-xs uppercase tracking-widest text-accent font-semibold mb-6 hover:text-primary transition-colors"
            >
              <UnfoldHorizontal size={14} />
              {showOriginal ? 'KNM Doors-Tec Render' : 'Original'}
            </button>
            <p className="font-sans text-[10px] text-on-surface-variant mb-4">Composited for natural light &amp; shadows</p>
            <div className="flex gap-4">
              <button onClick={handleDownload} className="bg-primary text-on-primary py-3 px-8 font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent hover:text-primary transition-all duration-300 flex items-center gap-2">
                <Download size={14} />
                Download
              </button>
              <button className="py-3 px-8 border border-accent text-accent font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent/10 transition-all duration-300 flex items-center gap-2">
                <ArrowRight size={14} />
                Request Quote
              </button>
              <button onClick={handleReset} className="py-3 px-8 keyline font-sans text-xs uppercase tracking-widest font-bold text-on-surface-variant hover:bg-surface-container transition-all duration-300">
                Try Another Photo
              </button>
            </div>
          </div>
        )}

        {currentState === 'manual' && selectedDoor && roomImageBase64 && (
          <CanvasCompositor
            roomImageBase64={roomImageBase64}
            door={selectedDoor}
            onComplete={setResult}
            onBack={() => { reset(); }}
          />
        )}

        {currentState === 'error' && (
          <div className="w-full max-w-md bg-surface-bright p-8 flex flex-col items-center text-center animate-fade-in">
            <div className="w-12 h-12 rounded-full bg-error-container flex items-center justify-center mb-4 text-error">
              <AlertCircle size={24} />
            </div>
            <h3 className="font-display text-lg text-primary font-semibold mb-2">Composition Error</h3>
            <p className="font-body text-sm text-on-surface-variant mb-6">{errorMessage}</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={startManual} className="bg-primary text-on-primary py-3 px-6 font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent hover:text-primary transition-all duration-300 flex items-center gap-2">
                <Move size={14} /> Manual Compositing
              </button>
              <button onClick={handleRetry} className="py-3 px-6 border border-accent text-accent font-sans text-xs uppercase tracking-widest font-bold hover:bg-accent/10 transition-all duration-300">
                Retry AI
              </button>
              <button onClick={handleReset} className="py-3 px-6 keyline font-sans text-xs uppercase tracking-widest font-bold text-on-surface-variant hover:bg-surface-container transition-all duration-300">
                Reset
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
