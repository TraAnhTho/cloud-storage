import React from 'react';
import { Heart, MoreHorizontal, Play, FileText, Music } from 'lucide-react';
import { FileItem } from '../../api/fileService';
import { formatDate } from '../../utils/fileUtils';

interface LatestFilesProps {
  files: FileItem[];
  onOpen?: (file: FileItem) => void;
}

const isImage = (name: string) => /\.(png|jpe?g|gif|webp|svg)$/i.test(name);
const isVideo = (name: string) => /\.(mp4|mov|avi|mkv|webm)$/i.test(name);
const isAudio = (name: string) => /\.(mp3|wav|flac|ogg|m4a)$/i.test(name);

const coverPalettes = [
  'linear-gradient(135deg, #f2e0d0 0%, #e8b4a8 100%)',
  'linear-gradient(135deg, #a8c9e8 0%, #6E88B0 100%)',
  'linear-gradient(135deg, #e8d5e8 0%, #c9a9d9 100%)',
  'linear-gradient(135deg, #d4e0ca 0%, #9cc688 100%)',
  'linear-gradient(135deg, #fbe7d7 0%, #f2c5c5 100%)',
  'linear-gradient(135deg, #c9d2e3 0%, #a8d4e8 100%)',
];

export default function LatestFiles({ files, onOpen }: LatestFilesProps) {
  const latest = [...files]
    .filter(f => f.type === 'file')
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 8);

  if (latest.length === 0) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm text-[#2d2a35] tracking-tight flex items-center gap-2">
          Mới nhất
          <span className="text-xs text-[#717182]">✨</span>
        </h3>
        <button className="text-xs text-[#6E88B0] hover:underline">Xem tất cả</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {latest.map((file, i) => {
          const image = isImage(file.name);
          const video = isVideo(file.name);
          const audio = isAudio(file.name);

          return (
            <button
              key={file.id}
              onClick={() => onOpen?.(file)}
              className="group relative bg-white/80 backdrop-blur-sm rounded-2xl p-2.5 border border-white/60 hover:shadow-lg hover:scale-[1.02] transition-all text-left"
            >
              {/* Cover */}
              <div
                className="relative w-full aspect-[5/3] rounded-xl overflow-hidden flex items-center justify-center"
                style={{ background: coverPalettes[i % coverPalettes.length] }}
              >
                {image && file.thumbnailUrl ? (
                  <img src={file.thumbnailUrl} alt={file.name} className="w-full h-full object-cover" />
                ) : video ? (
                  <div className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center shadow-md">
                    <Play size={18} className="text-[#2d2a35] ml-0.5" fill="currentColor" />
                  </div>
                ) : audio ? (
                  <Music size={28} className="text-white/90" />
                ) : (
                  <FileText size={28} className="text-white/90" />
                )}

                {/* Top actions */}
                <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="w-6 h-6 rounded-full bg-white/90 flex items-center justify-center">
                    <Heart size={12} className={file.isFavorite ? 'text-rose-500 fill-rose-500' : 'text-[#2d2a35]'} />
                  </span>
                  <span className="w-6 h-6 rounded-full bg-white/90 flex items-center justify-center">
                    <MoreHorizontal size={12} className="text-[#2d2a35]" />
                  </span>
                </div>
              </div>

              {/* Meta */}
              <div className="flex items-center justify-between mt-2 px-1">
                <div className="min-w-0">
                  <p className="text-xs text-[#2d2a35] truncate">{file.name}</p>
                  <p className="text-[10px] text-[#717182] mt-0.5">{formatDate(file.updatedAt)}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #a8c9e8, #c9a9d9)' }}>
                    <Heart size={10} className="text-white" />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
