import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchStarredFiles, toggleStarred } from '../store/fileSlice';
import { Star } from 'lucide-react';
import FileIcon from '../components/files/FileIcon';
import PreviewModal from '../components/files/PreviewModal';
import { FileItem } from '../api/fileService';
import { formatFileSize, formatDate } from '../utils/fileUtils';
import { toast } from 'sonner';

const thumbPalettes = [
  'linear-gradient(135deg, #fbe7d7 0%, #f2e0d0 100%)',
  'linear-gradient(135deg, #e3ecfa 0%, #c9d2e3 100%)',
  'linear-gradient(135deg, #f5e9f7 0%, #e8d5e8 100%)',
  'linear-gradient(135deg, #e8f0e3 0%, #d4e0ca 100%)',
];

export default function Starred() {
  const dispatch = useDispatch<AppDispatch>();
  const { files, isLoading } = useSelector((state: RootState) => state.files);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);

  useEffect(() => {
    dispatch(fetchStarredFiles());
  }, [dispatch]);

  const removeStar = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    dispatch(toggleStarred(id)).then(() => toast.success('Đã bỏ gắn sao'));
  };

  return (
    <div className="flex-1 p-6 overflow-auto" style={{ background: 'linear-gradient(135deg, #faf6f2 0%, #f0e8f4 50%, #e8eef6 100%)' }}>
      <div className="mb-6">
        <h1 className="text-2xl text-[#2d2a35] flex items-center gap-2">
          <Star size={24} className="text-yellow-500" fill="currentColor" />
          Quan trọng
        </h1>
        <p className="text-sm text-[#717182] mt-1">Các tệp bạn đã gắn sao</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">Đang tải...</div>
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 rounded-3xl bg-white/60 backdrop-blur-sm border border-white/60">
          <div
            className="w-20 h-20 rounded-3xl flex items-center justify-center mb-4 shadow-md"
            style={{ background: 'linear-gradient(135deg, #fef3e7 0%, #fde4c2 100%)' }}
          >
            <Star size={36} className="text-yellow-500" fill="currentColor" />
          </div>
          <p className="text-[#2d2a35]">Chưa có tệp nào được gắn sao</p>
          <p className="text-sm text-[#717182] mt-1">Gắn sao các tệp quan trọng để truy cập nhanh</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {files.map((file, i) => (
            <div
              key={file.id}
              onClick={() => setPreviewFile(file)}
              className="group relative flex flex-col rounded-2xl bg-white/80 backdrop-blur-sm border border-white/70 transition-all hover:shadow-lg hover:scale-[1.02] text-left cursor-pointer"
            >
              <div
                className="h-32 rounded-t-2xl flex items-center justify-center"
                style={{ background: thumbPalettes[i % thumbPalettes.length] }}
              >
                <div className="w-14 h-14 rounded-2xl bg-white/70 backdrop-blur-sm flex items-center justify-center shadow-sm">
                  <FileIcon type={file.type} mimeType={file.mimeType} size={28} />
                </div>
                <button 
                  onClick={(e) => removeStar(e, file.id)}
                  className="absolute top-2 left-2 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center shadow-sm hover:scale-110 transition-transform"
                >
                  <Star size={14} className="text-yellow-500" fill="currentColor" />
                </button>
              </div>
              <div className="p-3">
                <p className="text-sm text-[#2d2a35] font-medium truncate">{file.name}</p>
                <p className="text-[11px] text-[#717182] mt-0.5">
                  {file.type === 'folder' ? 'Thư mục' : formatFileSize(file.size)} · {formatDate(file.updatedAt)}
                </p>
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
