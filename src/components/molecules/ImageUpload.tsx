'use client';
import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { twMerge } from 'tailwind-merge';
import { Icon, Typography } from '@/components';
import { buildImageUrl } from '@/lib/buildImageUrl';

type Props = {
  onMainImageChange: (file: File | null) => void;
  onSubImagesChange: (files: (File | null)[]) => void;
  mainImageUrl?: string; // <-- NEW
  subImageUrls?: (string | null)[]; // <-- NEW
  maxSizeMB?: number;
};

const ImageUploader: React.FC<Props> = ({
  onMainImageChange,
  onSubImagesChange,
  mainImageUrl,
  subImageUrls = [],
  maxSizeMB = 5,
}) => {
  const mainInputRef = useRef<HTMLInputElement>(null);
  const subInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  const [mainPreview, setMainPreview] = useState<string | null>(null);
  const [isMainDragOver, setIsMainDragOver] = useState(false);

  const [subImages, setSubImages] = useState<(File | null)[]>([null, null, null, null]);
  const [subPreviews, setSubPreviews] = useState<(string | null)[]>([null, null, null, null]);
  const [subDragOverIndex, setSubDragOverIndex] = useState<number | null>(null);

  const isObjectUrl = (url: string | null) => !!url && url.startsWith('blob:');

  useEffect(() => {
    if (!mainPreview && mainImageUrl && !isObjectUrl(mainImageUrl)) {
      setMainPreview(buildImageUrl(mainImageUrl));
    }

    if (subPreviews.every((p) => !p) && subImageUrls?.length) {
      const previews = subImageUrls.map((url) =>
        url && !isObjectUrl(url) ? buildImageUrl(url) : url || null
      );
      setSubPreviews(previews);

      const imageFiles = subImageUrls.map(() => null);
      setSubImages(imageFiles);
      onSubImagesChange(imageFiles);
    }
  }, [mainImageUrl, mainPreview, subImageUrls, subPreviews, onSubImagesChange]);

  useEffect(() => {
    return () => {
      if (isObjectUrl(mainPreview)) URL.revokeObjectURL(mainPreview!);
      subPreviews.forEach((url) => {
        if (isObjectUrl(url)) URL.revokeObjectURL(url!);
      });
    };
  }, [mainPreview, subPreviews]);

  const validateFile = (file: File): boolean => {
    return ['image/jpeg', 'image/png'].includes(file.type) && file.size <= maxSizeMB * 1024 * 1024;
  };

  const handleMainFile = (file: File) => {
    if (validateFile(file)) {
      if (mainPreview && isObjectUrl(mainPreview)) URL.revokeObjectURL(mainPreview);
      const url = URL.createObjectURL(file);
      setMainPreview(url);
      onMainImageChange(file);
    }
  };

  const handleMainChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleMainFile(file);
    if (mainInputRef.current) mainInputRef.current.value = '';
  };

  const handleSubChange = (index: number, file: File | null) => {
    const updatedFiles = [...subImages];
    const updatedPreviews = [...subPreviews];

    if (file && validateFile(file)) {
      if (updatedPreviews[index] && isObjectUrl(updatedPreviews[index])) {
        URL.revokeObjectURL(updatedPreviews[index]!);
      }
      updatedFiles[index] = file;
      updatedPreviews[index] = URL.createObjectURL(file);
    } else {
      if (updatedPreviews[index] && isObjectUrl(updatedPreviews[index])) {
        URL.revokeObjectURL(updatedPreviews[index]!);
      }
      updatedFiles[index] = null;
      updatedPreviews[index] = null;
    }

    setSubImages(updatedFiles);
    setSubPreviews(updatedPreviews);
    onSubImagesChange(updatedFiles);
  };

  const handleSubDelete = (index: number) => {
    handleSubChange(index, null);
    if (subInputRefs[index].current) subInputRefs[index].current!.value = '';
  };

  return (
    <div className="space-y-4">
      {/* Main Image Upload */}
      <div
        className={twMerge(
          'relative mt-4 rounded-lg lg:w-xs flex flex-col justify-center items-center space-y-2 h-64 text-center cursor-pointer',
          mainPreview
            ? 'border border-fog bg-mist'
            : isMainDragOver
              ? 'border-2 border-dashed border-primary bg-primary/5'
              : 'border-2 border-dashed border-secondary/50 bg-secondary/2'
        )}
        onClick={() => mainInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsMainDragOver(true);
        }}
        onDragLeave={() => setIsMainDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsMainDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleMainFile(file);
        }}
      >
        {mainPreview ? (
          <div className="relative mt-4 w-full h-full rounded-md overflow-hidden cursor-pointer">
            <div className="flex items-center justify-center w-full h-full">
              <Image
                src={mainPreview}
                alt="Main Image"
                className="max-w-full max-h-full object-contain"
                width={172}
                height={172}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-2">
            <Image
              src="/fileupload.png"
              alt="Upload"
              width={48}
              height={48}
              className="max-w-full max-h-full object-contain"
            />
            <Typography variant="xs" className="text-nowrap">
              Drag & drop image here or <span className="text-primary underline">Browse</span>
            </Typography>
            <Typography variant="xs" className="text-stone">
              JPEG & PNG format, up to {maxSizeMB}MB
            </Typography>
          </div>
        )}
        {mainPreview && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (mainPreview && isObjectUrl(mainPreview)) {
                URL.revokeObjectURL(mainPreview);
              }
              setMainPreview(null);
              onMainImageChange(null);
              if (mainInputRef.current) mainInputRef.current.value = '';
            }}
            className="absolute top-2 right-2 bg-alert/10 border border-alert rounded-full p-1 hover:bg-alert/20"
          >
            <Icon name="Delete02Icon" className="text-alert cursor-pointer" />
          </button>
        )}
        <input
          ref={mainInputRef}
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleMainChange}
          className="hidden"
        />
      </div>

      {/* Sub Images Upload */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {subImages.map((_, index) => (
          <div
            key={index}
            className={twMerge(
              'relative w-full aspect-square rounded-md flex items-center justify-center transition-colors cursor-pointer',
              subPreviews[index]
                ? 'border border-fog bg-mist'
                : subDragOverIndex === index
                  ? 'border border-fog bg-mist'
                  : 'border-2 border-dashed border-primary/50 bg-secondary/2'
            )}
            onClick={() => subInputRefs[index].current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setSubDragOverIndex(index);
            }}
            onDragLeave={() => setSubDragOverIndex(null)}
            onDrop={(e) => {
              e.preventDefault();
              setSubDragOverIndex(null);
              const file = e.dataTransfer.files?.[0];
              if (file) handleSubChange(index, file);
            }}
          >
            {subPreviews[index] ? (
              <Image
                src={subPreviews[index]!}
                alt={`Sub ${index + 1}`}
                height={48}
                width={48}
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <Image
                src="/fileupload.png"
                alt="Sub Upload"
                width={24}
                height={24}
                className="max-w-full max-h-full object-contain"
              />
            )}

            {subPreviews[index] && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleSubDelete(index);
                }}
                className="absolute top-1 right-1 bg-alert/10 border border-alert rounded-full p-0.5 hover:bg-alert/20 cursor-pointer"
              >
                <Icon name="Delete02Icon" className="text-alert" size={12} />
              </button>
            )}

            <input
              ref={subInputRefs[index]}
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                handleSubChange(index, file);
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageUploader;
