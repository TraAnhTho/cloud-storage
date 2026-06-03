import React from 'react';
import { Camera, Video, Mic, FileText, Folder, ChevronRight, FileArchive } from 'lucide-react';
import { FileItem } from '../../api/fileService';

interface QuickAccessProps {
  files: FileItem[];
  onCategoryClick?: (category: string) => void;
}

const mockAvatars = [
  { bg: 'linear-gradient(135deg, #ff9a8b, #ff6a88)', letter: 'A' },
  { bg: 'linear-gradient(135deg, #a8c9e8, #6E88B0)', letter: 'B' },
  { bg: 'linear-gradient(135deg, #d4e0ca, #9cc688)', letter: 'C' },
];

export default function QuickAccess({ files, onCategoryClick }: QuickAccessProps) {
  const count = (predicate: (f: FileItem) => boolean) =>
    files.filter(predicate).length;

  const categories = [
    {
      key: 'images',
      label: 'Hình ảnh',
      sub: 'Ngày tải lên: 15 tháng 4, 2026',
      icon: <Camera size={30} className="text-white" strokeWidth={2} />,
      count: count(f => /\.(png|jpe?g|gif|webp|svg)$/i.test(f.name)),
      bg: 'linear-gradient(135deg, #fbe7d7 0%, #f2e0d0 100%)',
      iconBg: 'linear-gradient(135deg, #ff9a8b, #ff6a88)',
      decor: 'radial-gradient(circle at 70% 30%, rgba(255,154,139,0.3) 0%, transparent 60%)',
    },
    {
      key: 'videos',
      label: 'Video',
      sub: 'Ngày tải lên: 20 tháng 4, 2026',
      icon: <Video size={30} className="text-white" strokeWidth={2} />,
      count: count(f => /\.(mp4|mov|avi|mkv|webm)$/i.test(f.name)),
      bg: 'linear-gradient(135deg, #e3ecfa 0%, #c9d2e3 100%)',
      iconBg: 'linear-gradient(135deg, #6E88B0, #8da3c4)',
      decor: 'radial-gradient(circle at 30% 70%, rgba(110,136,176,0.3) 0%, transparent 60%)',
    },
    {
      key: 'audio',
      label: 'Âm thanh',
      sub: 'Ngày tải lên: 22 tháng 4, 2026',
      icon: <Mic size={30} className="text-white" strokeWidth={2} />,
      count: count(f => /\.(mp3|wav|flac|ogg|m4a)$/i.test(f.name)),
      bg: 'linear-gradient(135deg, #f5e9f7 0%, #e8d5e8 100%)',
      iconBg: 'linear-gradient(135deg, #b06eaf, #c98dc5)',
      decor: 'radial-gradient(circle at 70% 30%, rgba(176,110,175,0.3) 0%, transparent 60%)',
    },
    {
      key: 'documents',
      label: 'Tài liệu',
      sub: 'Ngày tải lên: 23 tháng 4, 2026',
      icon: <FileText size={30} className="text-white" strokeWidth={2} />,
      count: count(f => /\.(pdf|docx?|xlsx?|pptx?|txt|md|csv)$/i.test(f.name)),
      bg: 'linear-gradient(135deg, #e8f0e3 0%, #d4e0ca 100%)',
      iconBg: 'linear-gradient(135deg, #7fae6b, #9cc688)',
      decor: 'radial-gradient(circle at 30% 70%, rgba(127,174,107,0.3) 0%, transparent 60%)',
    },
    {
      key: 'zip',
      label: '.zip',
      sub: 'Ngày tải lên: 24 tháng 4, 2026',
      icon: <FileArchive size={30} className="text-white" strokeWidth={2} />,
      count: count(f => /\.(zip|rar|7z|tar|gz)$/i.test(f.name)),
      bg: 'linear-gradient(135deg, #f2e0d0 0%, #dce5f0 100%)',
      iconBg: 'linear-gradient(135deg, #a8c9e8, #c9a9d9)',
      decor: 'radial-gradient(circle at 70% 30%, rgba(168,201,232,0.3) 0%, transparent 60%)',
    },
  ];

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm text-[#2d2a35] tracking-tight flex items-center gap-2">
          <Folder size={16} className="text-[#6E88B0]" />
          Thư mục
        </h3>
        <span className="text-xs text-[#717182]">{files.length} mục</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {categories.map(cat => (
          <div
            key={cat.key}
            className="group relative overflow-hidden rounded-2xl p-4 border border-white/60 hover:shadow-lg hover:scale-[1.01] transition-all"
            style={{ background: cat.bg }}
          >
            {/* Decorative glow */}
            <div className="absolute inset-0 pointer-events-none" style={{ background: cat.decor }} />

            <div className="relative flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-sm text-[#2d2a35] tracking-tight">{cat.label}</p>
                <p className="text-[11px] text-[#2d2a35]/60 mt-0.5">Tổng {cat.count} tệp</p>

              </div>

              {/* Icon block */}
              <div
                className="w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center shrink-0 ml-3 -rotate-6 group-hover:rotate-0 transition-transform"
                style={{ background: cat.iconBg }}
              >
                {cat.icon}
              </div>
            </div>

            {/* Open button */}
            <button
              onClick={() => onCategoryClick?.(cat.key)}
              className="relative mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-[#2d2a35] text-xs shadow-sm hover:shadow-md transition-all"
            >
              Mở ({cat.count})
              <ChevronRight size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
