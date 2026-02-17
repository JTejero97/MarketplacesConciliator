import React, { useRef } from 'react';
import { UploadCloud, CheckCircle, Loader2 } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  loading: boolean;
  currentFile: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, loading, currentFile }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith('.xlsx')) {
        onFileSelect(file);
      } else {
        alert("Por favor sube un archivo Excel (.xlsx) válido.");
      }
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`
        relative group cursor-pointer
        border-2 border-dashed rounded-lg p-6 transition-all duration-300 ease-in-out
        flex flex-col items-center justify-center text-center
        ${currentFile 
          ? 'border-brand-500 bg-brand-50/50' 
          : 'border-slate-600/50 bg-slate-800/30 hover:bg-slate-800/50 hover:border-brand-400'}
      `}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleChange}
        accept=".xlsx"
        className="hidden"
      />
      
      {loading ? (
        <div className="flex flex-col items-center text-brand-400">
          <Loader2 className="w-8 h-8 animate-spin mb-2" />
          <p className="text-sm font-medium">Procesando...</p>
        </div>
      ) : currentFile ? (
        <div className="flex flex-col items-center text-brand-400 animate-in fade-in zoom-in duration-300">
          <CheckCircle className="w-10 h-10 mb-2" />
          <p className="font-semibold text-sm break-all">{currentFile}</p>
          <p className="text-xs text-slate-400 mt-1">Clic para cambiar</p>
        </div>
      ) : (
        <>
          <div className="bg-slate-700/50 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform duration-300">
            <UploadCloud className="w-6 h-6 text-brand-400" />
          </div>
          <p className="text-sm font-medium text-slate-200">
            Subir Excel (.xlsx)
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Arrastra o haz clic
          </p>
        </>
      )}
    </div>
  );
};