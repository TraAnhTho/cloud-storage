import React from 'react';
import { X, Camera, Video, Mic, FileText, Eye, Download, Share2, FileArchive } from 'lucide-react';
import { FileItem } from '../../api/fileService';
import { formatFileSize, formatDate } from '../../utils/fileUtils';
import FileIcon from './FileIcon';

interface CategoryFilesDialogProps {
  category: 'images' | 'videos' | 'audio' | 'documents' | 'zip';
  files: FileItem[];
  onClose: () => void;
  onPreview: (file: FileItem) => void;
  onShare: (file: FileItem) => void;
  onDownload: (file: FileItem) => void;
}

const META = {
  images: {
    label: 'Hình ảnh',
    icon: <Camera size={20} className="text-white" />,
    iconBg: 'linear-gradient(135deg, #ff9a8b, #ff6a88)',
    headerBg: 'linear-gradient(120deg, #fbe7d7 0%, #f2e0d0 100%)',
    test: (n: string) => /\.(png|jpe?g|gif|webp|svg)$/i.test(n),
  },
  videos: {
    label: 'Video',
    icon: <Video size={20} className="text-white" />,
    iconBg: 'linear-gradient(135deg, #6E88B0, #8da3c4)',
    headerBg: 'linear-gradient(120deg, #e3ecfa 0%, #c9d2e3 100%)',
    test: (n: string) => /\.(mp4|mov|avi|mkv|webm)$/i.test(n),
  },
  audio: {
    label: 'Âm thanh',
    icon: <Mic size={20} className="text-white" />,
    iconBg: 'linear-gradient(135deg, #b06eaf, #c98dc5)',
    headerBg: 'linear-gradient(120deg, #f5e9f7 0%, #e8d5e8 100%)',
    test: (n: string) => /\.(mp3|wav|flac|ogg|m4a)$/i.test(n),
  },
  documents: {
    label: 'Tài liệu',
    icon: <FileText size={20} className="text-white" />,
    iconBg: 'linear-gradient(135deg, #7fae6b, #9cc688)',
    headerBg: 'linear-gradient(120deg, #e8f0e3 0%, #d4e0ca 100%)',
    test: (n: string) => /\.(pdf|docx?|xlsx?|pptx?|txt|md|csv)$/i.test(n),
  },
  zip: {
    label: '.zip',
    icon: <FileArchive size={20} className="text-white" />,
    iconBg: 'linear-gradient(135deg, #a8c9e8, #c9a9d9)',
    headerBg: 'linear-gradient(120deg, #f2e0d0 0%, #dce5f0 100%)',
    test: (n: string) => /\.(zip|rar|7z|tar|gz)$/i.test(n),
  },
} as const;

export default function CategoryFilesDialog({
  category,
  files,
  onClose,
  onPreview,
  onShare,
  onDownload,
}: CategoryFilesDialogProps) {
  const meta = META[category];
  const filtered = files.filter(f => f.type === 'file' && meta.test(f.name));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Gradient header */}
        <div className="relative px-6 py-5 overflow-hidden" style={{ background: meta.headerBg }}>
          <div
            className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-50"
            style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)' }}
          />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-2xl shadow-md flex items-center justify-center"
                style={{ background: meta.iconBg }}
              >
                {meta.icon}
              </div>
              <div>
                <h3 className="text-[#2d2a35] tracking-tight text-lg">{meta.label}</h3>
                <p className="text-xs text-[#2d2a35]/70">Tổng {filtered.length} tệp</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-white/40 rounded-full transition-colors">
              <X size={18} className="text-[#2d2a35]" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-[#717182]">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3 shadow-sm"
                style={{ background: meta.iconBg, opacity: 0.5 }}
              >
                {meta.icon}
              </div>
              <p className="text-sm">Chưa có tệp nào trong mục này</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filtered.map(file => (
                <div
                  key={file.id}
                  className="group flex items-center gap-3 p-3 rounded-2xl bg-[#faf6f2]/60 hover:bg-white border border-transparent hover:border-[#6E88B0]/15 hover:shadow-sm transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm border border-[#6E88B0]/10">
                    <FileIcon type="file" mimeType={file.mimeType} size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#2d2a35] truncate">{file.name}</p>
                    <p className="text-xs text-[#717182]">
                      {formatFileSize(file.size)} · {formatDate(file.updatedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onPreview(file)}
                      className="p-1.5 rounded-lg hover:bg-[#f2e0d0]/60 transition-colors"
                      title="Mở"
                    >
                      <Eye size={15} className="text-[#6E88B0]" />
                    </button>
                    <button
                      onClick={() => onShare(file)}
                      className="p-1.5 rounded-lg hover:bg-[#f2e0d0]/60 transition-colors"
                      title="Chia sẻ"
                    >
                      <Share2 size={15} className="text-[#6E88B0]" />
                    </button>
                    <button
                      onClick={() => onDownload(file)}
                      className="p-1.5 rounded-lg hover:bg-[#f2e0d0]/60 transition-colors"
                      title="Tải xuống"
                    >
                      <Download size={15} className="text-[#6E88B0]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
