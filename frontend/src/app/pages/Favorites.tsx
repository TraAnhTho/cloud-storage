import React, { useEffect, useState } from 'react';
import { Heart, Folder } from 'lucide-react';
import { formatDate } from '../utils/fileUtils';
import PreviewModal from '../components/files/PreviewModal';
import { FileItem } from '../api/fileService';
import { toast } from 'sonner';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchFavoriteFiles, toggleFavorite } from '../store/fileSlice';

export default function Favorites() {
  const dispatch = useDispatch<AppDispatch>();
  const { files, isLoading } = useSelector((state: RootState) => state.files);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);

  useEffect(() => {
    dispatch(fetchFavoriteFiles());
  }, [dispatch]);

  const removeFav = (id: string) => {
    dispatch(toggleFavorite(id)).then(() => toast.success('Đã bỏ khỏi yêu thích'));
  };

  const thumbPalettes = [
    'linear-gradient(135deg, #fbe7d7 0%, #f2e0d0 100%)',
    'linear-gradient(135deg, #e3ecfa 0%, #c9d2e3 100%)',
    'linear-gradient(135deg, #f5e9f7 0%, #e8d5e8 100%)',
    'linear-gradient(135deg, #e8f0e3 0%, #d4e0ca 100%)',
  ];

  return (
    <div className="flex-1 p-6 overflow-auto" style={{ background: 'linear-gradient(135deg, #faf6f2 0%, #f0e8f4 50%, #e8eef6 100%)' }}>
      <div className="mb-6">
        <h1 className="text-2xl text-[#2d2a35] flex items-center gap-2">
          <Heart size={24} className="text-rose-500" fill="currentColor" />
          Yêu thích
        </h1>
        <p className="text-sm text-[#717182] mt-1">Các tệp bạn đã thả tym</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">Đang tải...</div>
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 rounded-3xl bg-white/60 backdrop-blur-sm border border-white/60">
          <div
            className="w-20 h-20 rounded-3xl flex items-center justify-center mb-4 shadow-md"
            style={{ background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)' }}
          >
            <Heart size={36} className="text-rose-500" fill="currentColor" />
          </div>
          <p className="text-[#2d2a35]">Chưa có mục yêu thích</p>
          <p className="text-sm text-[#717182] mt-1">Nhấp chuột phải vào tệp và chọn "Yêu thích" để thêm</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {files.map((item, i) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-2xl p-4 border border-white/60 hover:shadow-lg hover:scale-[1.01] transition-all"
              style={{ background: thumbPalettes[i % thumbPalettes.length] }}
            >
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[#2d2a35] font-medium tracking-tight truncate">{item.name}</p>
                  <p className="text-[11px] text-[#2d2a35]/60 mt-0.5">{formatDate(item.updatedAt)}</p>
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
                  onClick={() => setPreviewFile(item)}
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
