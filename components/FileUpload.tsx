import React, { useCallback, useState, useEffect } from 'react';
import { UploadIcon, FileTextIcon, CloseIcon } from './Icon';

interface FilePreviewProps {
  file: File;
  onRemove: (file: File) => void;
}

const FilePreview: React.FC<FilePreviewProps> = ({ file, onRemove }) => {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    let reader: FileReader | null = null;
    if (file.type.startsWith('image/')) {
      reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }

    return () => {
      if (reader) {
        reader.abort();
      }
    };
  }, [file]);

  return (
    <div className="relative group p-2 flex items-center space-x-2 border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50 dark:bg-slate-800/50">
      {preview ? (
        <img src={preview} alt={file.name} className="h-10 w-10 object-cover rounded-sm flex-shrink-0" />
      ) : (
        <FileTextIcon className="h-10 w-10 text-slate-400 flex-shrink-0" />
      )}
      <div className="flex-1 truncate text-sm text-slate-700 dark:text-slate-300">
        <p className="font-medium truncate">{file.name}</p>
        <p className="text-xs text-slate-500">{Math.round(file.size / 1024)} KB</p>
      </div>
      <button
        onClick={() => onRemove(file)}
        className="absolute top-1 right-1 p-0.5 rounded-full bg-slate-500/50 text-white opacity-0 group-hover:opacity-100 hover:bg-red-500 transition-opacity"
        aria-label={`Remove ${file.name}`}
      >
        <CloseIcon className="h-4 w-4" />
      </button>
    </div>
  );
};


interface FileUploadProps {
  onFilesChange: (files: FileList) => void;
  onRemoveFile: (file: File) => void;
  selectedFiles: File[];
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesChange, onRemoveFile, selectedFiles }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = useCallback((files: FileList | null) => {
    if (files && files.length > 0) {
      onFilesChange(files);
    }
  }, [onFilesChange]);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    // Reset the input value to allow selecting the same file again after removing it
    e.target.value = '';
  };

  const borderStyle = isDragging ? 'border-indigo-500' : 'border-slate-300 dark:border-slate-600';

  return (
    <div className="w-full">
      <label htmlFor="file-upload" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
        Upload Receipts
      </label>
      <div className="flex flex-col gap-4">
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`relative group w-full border-2 ${borderStyle} border-dashed rounded-lg flex justify-center items-center cursor-pointer bg-slate-50 dark:bg-slate-800 hover:border-indigo-400 transition-all duration-200 ${selectedFiles.length > 0 ? 'h-24' : 'h-64'}`}
        >
          <input
            id="file-upload"
            name="file-upload"
            type="file"
            multiple
            className="sr-only"
            accept="image/png, image/jpeg, application/pdf"
            onChange={handleInputChange}
          />
          <div className="text-center p-4">
            <UploadIcon className="mx-auto h-12 w-12 text-slate-400" />
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500">PNG, JPG or PDF</p>
          </div>
        </div>

        {selectedFiles.length > 0 && (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300">Selected Files ({selectedFiles.length}):</h3>
            {selectedFiles.map((file, index) => (
              <FilePreview key={`${file.name}-${file.lastModified}-${index}`} file={file} onRemove={onRemoveFile} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
