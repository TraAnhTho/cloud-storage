/**
 * Custom hook để handle file upload với drag & drop
 */

import { useState, useCallback, DragEvent } from 'react';

interface UseFileDropOptions {
  onDrop?: (files: File[]) => void;
  maxFiles?: number;
  maxSizeInMB?: number;
  acceptedFileTypes?: string[];
}

export function useFileDrop(options: UseFileDropOptions = {}) {
  const { onDrop, maxFiles = 10, maxSizeInMB = 100, acceptedFileTypes } = options;
  
  const [isDragging, setIsDragging] = useState(false);
  const [dragCounter, setDragCounter] = useState(0);

  const validateFile = useCallback((file: File): { valid: boolean; error?: string } => {
    // Check file size
    const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
    if (file.size > maxSizeInBytes) {
      return { 
        valid: false, 
        error: `File "${file.name}" vượt quá ${maxSizeInMB}MB` 
      };
    }

    // Check file type if specified
    if (acceptedFileTypes && acceptedFileTypes.length > 0) {
      const fileType = file.type;
      const isAccepted = acceptedFileTypes.some(type => {
        if (type.endsWith('/*')) {
          const baseType = type.split('/')[0];
          return fileType.startsWith(baseType + '/');
        }
        return fileType === type;
      });

      if (!isAccepted) {
        return { 
          valid: false, 
          error: `File type "${fileType}" không được hỗ trợ` 
        };
      }
    }

    return { valid: true };
  }, [maxSizeInMB, acceptedFileTypes]);

  const handleDragEnter = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    setDragCounter(prev => prev + 1);
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    setDragCounter(prev => {
      const newCounter = prev - 1;
      if (newCounter === 0) {
        setIsDragging(false);
      }
      return newCounter;
    });
  }, []);

  const handleDragOver = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragging(false);
    setDragCounter(0);

    const files = Array.from(e.dataTransfer.files);
    
    if (files.length === 0) return;

    // Validate number of files
    if (files.length > maxFiles) {
      console.error(`Chỉ có thể tải lên tối đa ${maxFiles} file cùng lúc`);
      return;
    }

    // Validate each file
    const validFiles: File[] = [];
    for (const file of files) {
      const { valid, error } = validateFile(file);
      if (valid) {
        validFiles.push(file);
      } else {
        console.error(error);
      }
    }

    if (validFiles.length > 0) {
      onDrop?.(validFiles);
    }
  }, [maxFiles, validateFile, onDrop]);

  return {
    isDragging,
    dragHandlers: {
      onDragEnter: handleDragEnter,
      onDragLeave: handleDragLeave,
      onDragOver: handleDragOver,
      onDrop: handleDrop,
    },
    validateFile,
  };
}
