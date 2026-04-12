import React from 'react';
import { FileItem } from '../../api/fileService';
import { X, Download, Share2, ChevronLeft, ChevronRight } from 'lucide-react';
import FileIcon from './FileIcon';
import { formatFileSize } from '../../utils/fileUtils';

interface PreviewModalProps {
  file: FileItem;
  onClose: () => void;
  onDownload?: () => void;
  onShare?: () => void;
}

export default function PreviewModal({ file, onClose, onDownload, onShare }: PreviewModalProps) {
  const isImage = file.mimeType?.startsWith('image/');
  const isVideo = file.mimeType?.startsWith('video/');
  const isPDF = file.mimeType === 'application/pdf';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex flex-col" onClick={onClose}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-black/40" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <FileIcon type="file" mimeType={file.mimeType} size={20} className="text-white" />
          <div>
            <p className="text-white text-sm">{file.name}</p>
            <p className="text-gray-400 text-xs">{formatFileSize(file.size)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {onShare && (
            <button onClick={onShare} className="p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
              <Share2 size={18} />
            </button>
          )}
          {onDownload && (
            <button onClick={onDownload} className="p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
              <Download size={18} />
            </button>
          )}
          <button onClick={onClose} className="p-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-8" onClick={e => e.stopPropagation()}>
        {isImage && (file.previewUrl || file.thumbnailUrl) ? (
          <img
            src={file.previewUrl || file.thumbnailUrl}
            alt={file.name}
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
          />
        ) : isVideo ? (
          <div className="bg-gray-900 rounded-xl p-8 text-center">
            <FileIcon type="file" mimeType={file.mimeType} size={64} className="mx-auto mb-4 text-gray-400" />
            <p className="text-gray-300 text-lg">{file.name}</p>
            <p className="text-gray-500 text-sm mt-2">Xem trước video yêu cầu kết nối backend</p>
          </div>
        ) : isPDF ? (
          <div className="bg-gray-900 rounded-xl p-8 text-center">
            <FileIcon type="file" mimeType={file.mimeType} size={64} className="mx-auto mb-4 text-gray-400" />
            <p className="text-gray-300 text-lg">{file.name}</p>
            <p className="text-gray-500 text-sm mt-2">Xem trước PDF yêu cầu kết nối backend</p>
          </div>
        ) : (
          <div className="bg-gray-900 rounded-xl p-12 text-center">
            <FileIcon type="file" mimeType={file.mimeType} size={64} className="mx-auto mb-4 text-gray-400" />
            <p className="text-gray-300 text-lg">{file.name}</p>
            <p className="text-gray-500 text-sm mt-2">Không hỗ trợ xem trước loại tệp này</p>
          </div>
        )}
      </div>
    </div>
  );
}
