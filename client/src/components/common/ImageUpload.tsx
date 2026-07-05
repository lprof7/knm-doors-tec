import { useRef, useCallback, useState } from 'react';
import { Upload } from 'lucide-react';

interface ImageUploadProps {
  onFileSelect: (file: File, base64: string) => void;
  preview?: string;
  accept?: string;
  label?: string;
  maxSizeMB?: number;
}

export default function ImageUpload({
  onFileSelect,
  preview,
  accept = 'image/*',
  label = 'Click or drag to upload',
  maxSizeMB = 10,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback((file: File) => {
    console.log('[ImageUpload] File:', file.name, file.type, (file.size / 1024 / 1024).toFixed(2), 'MB');

    if (file.size > maxSizeMB * 1024 * 1024) {
      alert(`File size exceeds ${maxSizeMB}MB limit.`);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        console.log('[ImageUpload] File read as base64, length:', reader.result.length);
        onFileSelect(file, reader.result);
      }
    };
    reader.onerror = (err) => console.error('[ImageUpload] FileReader error:', err);
    reader.readAsDataURL(file);
  }, [onFileSelect, maxSizeMB]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => {
        console.log('[ImageUpload] Clicked to upload');
        inputRef.current?.click();
      }}
      className={`flex flex-col items-center justify-center p-6 border-2 border-dashed transition-all duration-300 cursor-pointer ${
        isDragging
          ? 'border-accent bg-accent/5 scale-[1.02]'
          : preview
            ? 'border-gray-300 bg-gray-50 hover:bg-gray-100'
            : 'border-accent/50 bg-gray-50 hover:bg-gray-100'
      }`}
    >
      {preview ? (
        <img src={preview} alt="Preview" className="max-h-48 object-contain rounded border" />
      ) : (
        <>
          <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3 text-accent">
            <Upload size={24} />
          </div>
          <span className="font-sans text-xs text-gray-500 font-medium text-center">
            {isDragging ? 'Drop your file here...' : label}
          </span>
          <span className="font-sans text-[10px] text-gray-400 mt-1">
            JPG, PNG, WEBP · Max {maxSizeMB}MB
          </span>
        </>
      )}
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={handleChange} />
    </div>
  );
}
