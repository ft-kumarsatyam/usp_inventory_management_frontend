'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { Icon } from '../atoms';

interface ChooseImageProps {
  onChange?: (file: File | null) => void;
}

const ChooseImage: React.FC<ChooseImageProps> = ({ onChange }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] ?? null;
    if (selectedFile && !['image/jpeg', 'image/png'].includes(selectedFile.type)) {
      alert('Only JPEG and PNG images are allowed.');
      return;
    }
    setPreview(selectedFile ? URL.createObjectURL(selectedFile) : null);
    onChange?.(selectedFile);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const droppedFile = e.dataTransfer.files?.[0] ?? null;
    if (droppedFile && !['image/jpeg', 'image/png'].includes(droppedFile.type)) {
      alert('Only JPEG and PNG images are allowed.');
      return;
    }

    setPreview(droppedFile ? URL.createObjectURL(droppedFile) : null);
    onChange?.(droppedFile);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleRemoveImage = () => {
    setPreview(null);
    if (inputRef.current) inputRef.current.value = '';
    onChange?.(null);
  };

  const handleClick = () => {
    // Always open the file picker, even if an image is already uploaded
    if (inputRef.current) {
      inputRef.current.click();
    }
  };

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onClick={handleClick}
      className={`border-2 ${
        preview ? 'border-fog' : 'border-dashed border-primary/50'
      } bg-secondary/5 relative w-full aspect-square rounded-md flex items-center justify-center transition-colors cursor-pointer hover:bg-secondary/10`}
    >
      {preview ? (
        <>
          {/* Uploaded image */}
          <Image src={preview} alt="Uploaded" fill className="object-contain rounded-md" />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleRemoveImage();
            }}
            className="absolute top-1 right-1 bg-alert/10 border border-alert rounded-full p-0.5 hover:bg-alert/20 cursor-pointer z-10"
          >
            <Icon name="Delete02Icon" className="text-alert" size={12} />
          </button>
        </>
      ) : (
        <>
          {/* Placeholder icon */}
          <Image
            src="/fileupload.png"
            alt="Upload"
            width={24}
            height={24}
            className="max-w-full max-h-full object-contain"
          />
        </>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};

export default ChooseImage;
