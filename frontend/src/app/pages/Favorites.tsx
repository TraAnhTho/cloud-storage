import React, { useState } from 'react';
import { Heart, Folder } from 'lucide-react';
import { formatDate } from '../utils/fileUtils';
import PreviewModal from '../components/files/PreviewModal';
import { FileItem } from '../api/fileService';
import { toast } from 'sonner';

interface FavItem {
  id: string;
  name: string;
  sharedBy: { name: string; avatarBg: string };
  updatedAt: string;
  cover: string;
}

const initialFavorites: FavItem[] = [
  {
    id: 'fav-1',
    name: 'Tài liệu nhóm CNPM',
    sharedBy: { name: 'Trần Minh Khoa', avatarBg: 'linear-gradient(135deg, #ff9a8b, #ff6a88)' },
    updatedAt: '2026-04-11T14:30:00Z',
    cover: 'linear-gradient(135deg, #fbe7d7 0%, #f2e0d0 100%)',
  },
  {
    id: 'fav-2',
    name: 'Slide bài giảng AI',
    sharedBy: { name: 'Lê Thị Hương', avatarBg: 'linear-gradient(135deg, #a8c9e8, #6E88B0)' },
    updatedAt: '2026-04-10T09:15:00Z',
    cover: 'linear-gradient(135deg, #e3ecfa 0%, #c9d2e3 100%)',
  },
  {
    id: 'fav-3',
    name: 'Hình ảnh sự kiện IT Day',
    sharedBy: { name: 'Võ Thị Lan', avatarBg: 'linear-gradient(135deg, #b06eaf, #c98dc5)' },
    updatedAt: '2026-04-05T10:30:00Z',
    cover: 'linear-gradient(135deg, #f5e9f7 0%, #e8d5e8 100%)',
  },
];

export default function Favorites() {
  const [items, setItems] = useState(initialFavorites);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);

  const openItem = (item: FavItem) => {
    const fakeFile: FileItem = {
      id: item.id,
      name: item.name,
      type: 'folder',
      size: 0,
      parentId: null,
      path: `/${item.name}`,
      isShared: true,
      isFavorite: true,
      createdAt: item.updatedAt,
      updatedAt: item.updatedAt,
    };
    setPreviewFile(fakeFile);
  };

  const removeFav = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
    toast.success('Đã bỏ khỏi yêu thích');
  };

  return (
    <div className="flex-1 p-6 overflow-auto" style={{ background: 'linear-gradient(135deg, #faf6f2 0%, #f0e8f4 50%, #e8eef6 100%)' }}>
      <div className="mb-6">
        <h1 className="text-2xl text-[#2d2a35] flex items-center gap-2">
          <Heart size={24} className="text-rose-500" fill="currentColor" />
          Yêu thích
        </h1>
        <p className="text-sm text-[#717182] mt-1">Những mục được chia sẻ bạn đã tym</p>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 rounded-3xl bg-white/60 backdrop-blur-sm border border-white/60">
          <div
            className="w-20 h-20 rounded-3xl flex items-center justify-center mb-4 shadow-md"
            style={{ background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)' }}
          >
            <Heart size={36} className="text-rose-500" fill="currentColor" />
          </div>
          <p className="text-[#2d2a35]">Chưa có mục yêu thích</p>
          <p className="text-sm text-[#717182] mt-1">Bấm tym ở trang "Gần đây" để thêm</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {items.map(item => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-2xl p-4 border border-white/60 hover:shadow-lg hover:scale-[1.01] transition-all"
              style={{ background: item.cover }}
            >
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[#2d2a35] tracking-tight truncate">{item.name}</p>
                  <p className="text-[11px] text-[#2d2a35]/60 mt-0.5">{formatDate(item.updatedAt)}</p>

                  <div className="flex items-center gap-1.5 mt-3">
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] shadow-sm"
                      style={{ background: item.sharedBy.avatarBg }}
                    >
                      {item.sharedBy.name.charAt(0)}
                    </span>
                    <span className="text-xs text-[#2d2a35]/80 truncate">{item.sharedBy.name}</span>
                  </div>
                </div>

                <div
                  className="w-14 h-14 rounded-2xl shadow-lg flex items-center justify-center shrink-0 ml-3 -rotate-6 group-hover:rotate-0 transition-transform"
                  style={{ background: 'linear-gradient(135deg, #ff9a8b, #ff6a88)' }}
                >
                  <Heart size={26} className="text-white" fill="currentColor" />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <button
                  onClick={() => openItem(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white text-[#2d2a35] text-xs shadow-sm hover:shadow-md transition-all"
                >
                  <Folder size={12} /> Mở
                </button>
                <button
                  onClick={() => removeFav(item.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/80 hover:bg-rose-50 text-rose-500 text-xs shadow-sm hover:shadow-md transition-all"
                >
                  <Heart size={12} fill="currentColor" /> Bỏ yêu thích
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewFile && (
        <PreviewModal
          file={previewFile}
          onClose={() => setPreviewFile(null)}
          onDownload={() => toast.info('Tải xuống (demo)')}
          onShare={() => toast.info('Chia sẻ (demo)')}
        />
      )}
    </div>
  );
}
