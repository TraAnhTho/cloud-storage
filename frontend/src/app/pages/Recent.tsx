import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Clock, Users, Folder, ExternalLink } from 'lucide-react';
import { FileItem } from '../api/fileService';
import { formatFileSize, formatDate } from '../utils/fileUtils';
import FileIcon from '../components/files/FileIcon';
import LatestFiles from '../components/files/LatestFiles';
import PreviewModal from '../components/files/PreviewModal';
import { RootState } from '../store/store';
import { toast } from 'sonner';

// Mock shared-by-friends data
const mockSharedWithMe: (FileItem & { sharedBy: { name: string; email: string; avatar?: string } })[] = [
  {
    id: 'shared-1',
    name: 'Tài liệu nhóm CNPM',
    type: 'folder',
    size: 0,
    parentId: null,
    path: '/Tài liệu nhóm CNPM',
    isShared: true,
    isFavorite: false,
    createdAt: '2026-04-10T08:00:00Z',
    updatedAt: '2026-04-11T14:30:00Z',
    sharedBy: { name: 'Trần Minh Khoa', email: 'khoa.tran@example.com' },
  },
  {
    id: 'shared-2',
    name: 'Slide bài giảng AI',
    type: 'folder',
    size: 0,
    parentId: null,
    path: '/Slide bài giảng AI',
    isShared: true,
    isFavorite: false,
    createdAt: '2026-04-08T10:00:00Z',
    updatedAt: '2026-04-10T09:15:00Z',
    sharedBy: { name: 'Lê Thị Hương', email: 'huong.le@example.com' },
  },
  {
    id: 'shared-3',
    name: 'Đồ án tốt nghiệp - Nhóm 5',
    type: 'folder',
    size: 0,
    parentId: null,
    path: '/Đồ án tốt nghiệp',
    isShared: true,
    isFavorite: false,
    createdAt: '2026-04-05T07:30:00Z',
    updatedAt: '2026-04-09T18:00:00Z',
    sharedBy: { name: 'Nguyễn Hoàng Nam', email: 'nam.nguyen@example.com' },
  },
  {
    id: 'shared-4',
    name: 'Tài liệu ôn thi',
    type: 'folder',
    size: 0,
    parentId: null,
    path: '/Tài liệu ôn thi',
    isShared: true,
    isFavorite: false,
    createdAt: '2026-04-01T12:00:00Z',
    updatedAt: '2026-04-07T20:45:00Z',
    sharedBy: { name: 'Phạm Văn Đức', email: 'duc.pham@example.com' },
  },
  {
    id: 'shared-5',
    name: 'Hình ảnh sự kiện IT Day',
    type: 'folder',
    size: 0,
    parentId: null,
    path: '/Hình ảnh sự kiện IT Day',
    isShared: true,
    isFavorite: false,
    createdAt: '2026-03-28T15:00:00Z',
    updatedAt: '2026-04-05T10:30:00Z',
    sharedBy: { name: 'Võ Thị Lan', email: 'lan.vo@example.com' },
  },
];

export default function Recent() {
  const [items, setItems] = useState(mockSharedWithMe);
  const [isLoading, setIsLoading] = useState(true);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const myFiles = useSelector((state: RootState) => state.files.files);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex-1 p-6 overflow-auto" style={{ background: 'linear-gradient(135deg, #faf6f2 0%, #f0e8f4 50%, #e8eef6 100%)' }}>
      <div className="mb-6">
        <h1 className="text-2xl text-[#2d2a35] flex items-center gap-2">
          <Clock size={24} className="text-[#6E88B0]" />
          Gần đây
        </h1>
        <p className="text-sm text-[#717182] mt-1">
          Các tệp mới nhất của bạn và thư mục được bạn bè chia sẻ
        </p>
      </div>

      {/* Latest files section (merged from Dashboard) */}
      {myFiles.length > 0 && (
        <LatestFiles files={myFiles} onOpen={(f) => setPreviewFile(f)} />
      )}

      <div className="flex items-center justify-between mb-3 mt-2">
        <h3 className="text-sm text-[#2d2a35] tracking-tight flex items-center gap-2">
          <Users size={16} className="text-[#6E88B0]" />
          Được chia sẻ với tôi
        </h3>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-[#717182]">Đang tải...</div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-[#717182]">
          <Users size={48} className="mb-4 text-[#d4c5b5]" />
          <p className="text-lg text-[#717182]">Chưa có thư mục nào được chia sẻ</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map(item => (
            <div
              key={item.id}
              onClick={() => setPreviewFile(item)}
              className="group bg-white/80 backdrop-blur-sm rounded-2xl border border-[#6E88B0]/10 p-5 hover:shadow-lg hover:border-[#6E88B0]/25 transition-all cursor-pointer"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #f2e0d0, #6E88B0)' }}>
                  <Folder size={24} className="text-white" fill="currentColor" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm text-[#2d2a35] truncate">{item.name}</h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="w-5 h-5 rounded-full bg-[#6E88B0] flex items-center justify-center text-white text-[10px] shrink-0">
                      {item.sharedBy.name.charAt(0)}
                    </div>
                    <span className="text-xs text-[#717182] truncate">{item.sharedBy.name}</span>
                  </div>
                  <p className="text-xs text-[#717182] mt-1.5">{formatDate(item.updatedAt)}</p>
                </div>
                <button
                  className="opacity-0 group-hover:opacity-100 p-2 rounded-lg hover:bg-[#f2e0d0] transition-all"
                  onClick={(e) => { e.stopPropagation(); setPreviewFile(item); }}
                >
                  <ExternalLink size={16} className="text-[#6E88B0]" />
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
