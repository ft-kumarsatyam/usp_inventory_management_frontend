'use client';
import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { Column, Row, Typography, Button } from '@/components';

type FileUploadFieldProps = {
  label: string;
  helperText?: string;
  onFileChange?: (file: File | null) => void;
  chooseFileText?: string;
  accept?: string;
  maxFileSizeMB?: number;
  maxFileSizeKB?: number;
  placeholderImageSrc?: string;
  uploadedImageSrc?: string;
  placeholderAlt?: string;
  uploadedAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  required?: boolean;
  validationError?: string;
  value?: string; // Prefilled file URL
};

const FileUploadField: React.FC<FileUploadFieldProps> = ({
  label,
  helperText = 'Upload file (PDF, max 2MB)',
  onFileChange,
  chooseFileText = 'Choose File',
  accept = 'application/pdf',
  maxFileSizeMB = 2,
  maxFileSizeKB,
  placeholderImageSrc = '/uploadInvoice.png',
  uploadedImageSrc = '/pdf.png',
  placeholderAlt = 'Upload placeholder',
  uploadedAlt = 'Uploaded file',
  imageWidth = 80,
  imageHeight = 80,
  required = false,
  validationError,
  value,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('No File Chosen');
  const [error, setError] = useState<string | null>(null);
  const [hasFile, setHasFile] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [initialValueCleared, setInitialValueCleared] = useState(false); // 🆕

  const MAX_FILE_SIZE = maxFileSizeKB ? maxFileSizeKB * 1024 : maxFileSizeMB * 1024 * 1024;

  const isPdfFile = (url: string) => /\.pdf$/i.test(url);

  const extractFileName = (url: string) => {
    try {
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost';
      const pathname = new URL(url, baseUrl).pathname;
      return decodeURIComponent(pathname.substring(pathname.lastIndexOf('/') + 1));
    } catch {
      return 'File Available';
    }
  };

  useEffect(() => {
    if (!hasFile && value && !initialValueCleared) {
      setFileName(extractFileName(value));
    }
  }, [value, hasFile, initialValueCleared]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleChooseFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) {
      resetFile();
      onFileChange?.(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      resetFile();
      const sizeLimit = maxFileSizeKB ? `${maxFileSizeKB}KB` : `${maxFileSizeMB}MB`;
      setError(`File size exceeds ${sizeLimit} limit.`);
      onFileChange?.(null);
      return;
    }

    const acceptedTypes = accept.split(',').map((type) => type.trim());
    const isValidType = acceptedTypes.some((type) => {
      if (type.includes('/')) return file.type === type;
      if (type.startsWith('.')) return file.name.toLowerCase().endsWith(type.toLowerCase());
      return false;
    });

    if (!isValidType) {
      resetFile();
      setError('Invalid file type.');
      onFileChange?.(null);
      return;
    }

    const isImage = file.type.startsWith('image/');
    if (isImage && typeof window !== 'undefined') {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }

    setFileName(file.name);
    setHasFile(true);
    setInitialValueCleared(true); // ✅ mark initial value as replaced
    setError(null);
    onFileChange?.(file);
  };

  const handleDeleteFile = () => {
    resetFile();
    setInitialValueCleared(true); // ✅ mark initial value as cleared
    onFileChange?.(null);
  };

  const resetFile = () => {
    setFileName('No File Chosen');
    setHasFile(false);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (typeof window !== 'undefined' && previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const showChooseButton = !hasFile && (!value || initialValueCleared);
  const showDeleteButton = hasFile || (value && !initialValueCleared);

  const previewImageSrc = hasFile
    ? previewUrl || uploadedImageSrc
    : value && !initialValueCleared
      ? isPdfFile(value)
        ? uploadedImageSrc
        : value
      : placeholderImageSrc;

  return (
    <Column className="gap-2">
      <Typography>
        {label}
        {required && <span className="text-alert ml-1">*</span>}
      </Typography>

      <Row className="gap-3 items-start justify-start">
        <Image
          src={previewImageSrc}
          alt={hasFile ? uploadedAlt : placeholderAlt}
          width={imageWidth}
          height={imageHeight}
          className="rounded-md border border-fog bg-mist h-20"
        />

        <Column className="gap-1">
          <Row className="gap-2 pt-2 justify-start items-center">
            {showChooseButton && (
              <Button
                text={chooseFileText}
                variant="secondary"
                className="text-nowrap text-xs"
                onClick={handleChooseFileClick}
              />
            )}

            <Typography variant="xs" className="text-slate truncate max-w-[150px]">
              {fileName}
            </Typography>

            {showDeleteButton && (
              <Button
                className="md:mr-3 p-1.5 border border-alert text-alert bg-alert/10 hover:bg-alert/15"
                variant="ghost"
                icon="Delete02Icon"
                iconClassName="m-0"
                ariaLabel="delete"
                onClick={handleDeleteFile}
              />
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept={accept}
              className="hidden"
              onChange={handleFileChange}
            />
          </Row>

          <Typography variant="xs" className="italic text-stone">
            {helperText}
          </Typography>

          {error && (
            <Typography variant="xs" className="text-alert">
              {error}
            </Typography>
          )}
        </Column>
      </Row>

      {validationError && (
        <Typography variant="xs" className="text-alert">
          {validationError}
        </Typography>
      )}
    </Column>
  );
};

export default FileUploadField;
