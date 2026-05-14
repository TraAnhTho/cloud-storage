import React, { useEffect, useRef } from 'react';
import { FileItem } from '../../api/fileService';
import { Download, Pencil, Trash2, Share2, Star, Eye, FolderInput } from 'lucide-react';
import { canPreview } from '../../utils/fileUtils';

interface FileContextMenuProps {
  x: number;
  y: number;
  file: FileItem;
  onAction: (action: string) => void;
  onClose: () => void;
}

export default function FileContextMenu({ x, y, file, onAction, onClose }: FileContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  // Adjust position to stay in viewport
  const style: React.CSSProperties = {
    position: 'fixed',
    top: Math.min(y, window.innerHeight - 320),
    left: Math.min(x, window.innerWidth - 200),
    zIndex: 50,
  };

  const items = [
    ...(canPreview(file.mimeType, file.name) ? [{ action: 'preview', label: 'Xem trước', icon: <Eye size={16} /> }] : []),
    ...(file.type === 'file' ? [{ action: 'download', label: 'Tải xuống', icon: <Download size={16} /> }] : []),
    { action: 'rename', label: 'Đổi tên', icon: <Pencil size={16} /> },
    { action: 'share', label: 'Chia sẻ', icon: <Share2 size={16} /> },
    { action: 'favorite', label: file.isFavorite ? 'Bỏ yêu thích' : 'Yêu thích', icon: <Star size={16} className={file.isFavorite ? 'fill-yellow-400 text-yellow-400' : ''} /> },
    { action: 'star', label: file.isStarred ? 'Bỏ gắn sao' : 'Gắn sao', icon: <Star size={16} className={file.isStarred ? 'fill-yellow-400 text-yellow-400' : ''} /> },
    { action: 'divider', label: '', icon: null },
    { action: 'delete', label: 'Chuyển vào thùng rác', icon: <Trash2 size={16} />, danger: true },
  ];

  return (
    <div ref={ref} style={style} className="bg-white rounded-lg shadow-xl border border-gray-200 py-1.5 w-52 animate-in fade-in zoom-in-95 duration-100">
      {items.map((item, i) =>
        item.action === 'divider' ? (
          <div key={i} className="border-t border-gray-100 my-1" />
        ) : (
          <button
            key={item.action}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
              (item as any).danger ? 'text-red-600 hover:bg-red-50' : 'text-gray-700 hover:bg-gray-100'
            }`}
            onClick={() => onAction(item.action)}
          >
            {item.icon}
            {item.label}
          </button>
        )
      )}
    </div>
  );
}
