import React, { useCallback, useState } from 'react';
import { UploadCloud, FileType, AlertCircle } from 'lucide-react';
import { SUPPORTED_IMAGE_TYPES, SUPPORTED_PDF_TYPES } from '../constants';

interface FileUploaderProps {
  onFileSelected: (file: File) => void;
  isDisabled?: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelected, isDisabled = false }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!isDisabled) setIsDragging(true);
  }, [isDisabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateAndProcessFile = (file: File) => {
    const isImage = SUPPORTED_IMAGE_TYPES.includes(file.type);
    const isPdf = SUPPORTED_PDF_TYPES.includes(file.type);

    if (!isImage && !isPdf) {
      setError("Unsupported file type. Please upload a PNG, JPEG, or PDF.");
      return;
    }

    setError(null);
    onFileSelected(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isDisabled) return;

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      validateAndProcessFile(files[0]);
    }
  }, [isDisabled, onFileSelected]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  return (
    <div 
      className={`relative group cursor-pointer transition-all duration-300 ease-in-out rounded-2xl border-2 border-dashed p-10 text-center
        ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'}
        ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input 
        type="file" 
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        onChange={handleInputChange}
        accept={[...SUPPORTED_IMAGE_TYPES, ...SUPPORTED_PDF_TYPES].join(',')}
        disabled={isDisabled}
      />
      
      <div className="flex flex-col items-center space-y-4">
        <div className={`p-4 rounded-full ${isDragging ? 'bg-blue-100' : 'bg-slate-100 group-hover:scale-110 transition-transform'}`}>
          <UploadCloud className={`w-8 h-8 ${isDragging ? 'text-blue-600' : 'text-slate-400'}`} />
        </div>
        <div>
          <p className="text-lg font-medium text-slate-700">
            {isDragging ? "Drop file to upload" : "Click or drag file here"}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Supports PDF, PNG, JPEG (Max 20MB)
          </p>
        </div>
        
        {error && (
          <div className="flex items-center text-red-500 text-sm mt-2 bg-red-50 px-3 py-1 rounded-full">
            <AlertCircle className="w-4 h-4 mr-1" />
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUploader;