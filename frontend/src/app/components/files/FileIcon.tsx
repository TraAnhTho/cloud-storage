import React from 'react';
import {
  Folder, FileText, Image, Film, Music, Archive,
  FileSpreadsheet, Presentation, Code, File
} from 'lucide-react';

interface FileIconProps {
  type: 'file' | 'folder';
  mimeType?: string;
  size?: number;
  className?: string;
}

export default function FileIcon({ type, mimeType, size = 20, className = '' }: FileIconProps) {
  if (type === 'folder') {
    return <Folder size={size} className={`text-[#6E88B0] ${className}`} fill="currentColor" />;
  }

  if (!mimeType) return <File size={size} className={`text-gray-400 ${className}`} />;

  if (mimeType.startsWith('image/'))
    return <Image size={size} className={`text-green-500 ${className}`} />;
  if (mimeType.startsWith('video/'))
    return <Film size={size} className={`text-purple-500 ${className}`} />;
  if (mimeType.startsWith('audio/'))
    return <Music size={size} className={`text-pink-500 ${className}`} />;
  if (mimeType === 'application/pdf')
    return <FileText size={size} className={`text-red-500 ${className}`} />;
  if (mimeType.includes('word') || mimeType.includes('document'))
    return <FileText size={size} className={`text-blue-600 ${className}`} />;
  if (mimeType.includes('sheet') || mimeType.includes('excel'))
    return <FileSpreadsheet size={size} className={`text-green-600 ${className}`} />;
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint'))
    return <Presentation size={size} className={`text-orange-500 ${className}`} />;
  if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('7z'))
    return <Archive size={size} className={`text-yellow-600 ${className}`} />;
  if (mimeType.includes('javascript') || mimeType.includes('json') || mimeType.includes('html'))
    return <Code size={size} className={`text-indigo-500 ${className}`} />;

  return <File size={size} className={`text-gray-400 ${className}`} />;
}