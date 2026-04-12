import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { toggleSelectFile, clearSelection } from '../../store/fileSlice';
import { formatFileSize, formatDate } from '../../utils/fileUtils';
import FileIcon from './FileIcon';
import FileContextMenu from './FileContextMenu';
import { FileItem } from '../../api/fileService';
import { MoreVertical, Star, Share2 } from 'lucide-react';

interface FileListProps {
  files: FileItem[];
  viewMode: 'grid' | 'list';
  onFileOpen: (file: FileItem) => void;
  onFileAction: (action: string, file: FileItem) => void;
}

export default function FileList({ files, viewMode, onFileOpen, onFileAction }: FileListProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { selectedFiles } = useSelector((state: RootState) => state.files);
  const [contextMenu, setContextMenu] = React.useState<{ x: number; y: number; file: FileItem } | null>(null);

  const handleContextMenu = (e: React.MouseEvent, file: FileItem) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, file });
  };

  const folders = files.filter(f => f.type === 'folder');
  const fileItems = files.filter(f => f.type === 'file');

  if (files.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 text-gray-400">
        <FileIcon type="file" size={48} className="mb-4 text-gray-300" />
        <p className="text-lg text-gray-500">Chưa có tệp nào</p>
        <p className="text-sm text-gray-400 mt-1">Kéo thả tệp hoặc nhấn "Tải tệp lên"</p>
      </div>
    );
  }

  if (viewMode === 'grid') {
    return (
      <>
        {folders.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm text-gray-500 mb-3 px-1">Thư mục</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {folders.map(folder => (
                <div
                  key={folder.id}
                  className={`group flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all hover:bg-[#f2e0d0]/30 hover:border-[#6E88B0]/20 ${
                    selectedFiles.includes(folder.id) ? 'bg-[#f2e0d0]/40 border-[#6E88B0]/30 ring-1 ring-[#6E88B0]/20' : 'border-gray-200 bg-white'
                  }`}
                  onClick={() => dispatch(toggleSelectFile(folder.id))}
                  onDoubleClick={() => onFileOpen(folder)}
                  onContextMenu={(e) => handleContextMenu(e, folder)}
                >
                  <FileIcon type="folder" size={24} />
                  <span className="text-sm text-gray-800 truncate flex-1">{folder.name}</span>
                  <button
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-gray-200 transition-opacity"
                    onClick={(e) => { e.stopPropagation(); handleContextMenu(e, folder); }}
                  >
                    <MoreVertical size={16} className="text-gray-500" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {fileItems.length > 0 && (
          <div>
            <h3 className="text-sm text-gray-500 mb-3 px-1">Tệp</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {fileItems.map(file => (
                <div
                  key={file.id}
                  className={`group relative flex flex-col rounded-xl border cursor-pointer transition-all hover:shadow-md ${
                    selectedFiles.includes(file.id) ? 'bg-[#f2e0d0]/40 border-[#6E88B0]/30 ring-1 ring-[#6E88B0]/20' : 'border-gray-200 bg-white'
                  }`}
                  onClick={() => dispatch(toggleSelectFile(file.id))}
                  onDoubleClick={() => onFileOpen(file)}
                  onContextMenu={(e) => handleContextMenu(e, file)}
                >
                  <div className="h-32 rounded-t-xl bg-gray-50 flex items-center justify-center overflow-hidden">
                    {file.thumbnailUrl ? (
                      <img src={file.thumbnailUrl} alt={file.name} className="w-full h-full object-cover" />
                    ) : (
                      <FileIcon type="file" mimeType={file.mimeType} size={40} />
                    )}
                  </div>
                  <div className="p-3">
                    <div className="flex items-center gap-1">
                      <FileIcon type="file" mimeType={file.mimeType} size={16} />
                      <span className="text-sm text-gray-800 truncate flex-1">{file.name}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-400">{formatFileSize(file.size)}</span>
                      {file.isShared && <Share2 size={12} className="text-blue-400" />}
                      {file.isFavorite && <Star size={12} className="text-yellow-400" fill="currentColor" />}
                    </div>
                  </div>
                  <button
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 rounded-full bg-white/80 hover:bg-white shadow-sm transition-opacity"
                    onClick={(e) => { e.stopPropagation(); handleContextMenu(e, file); }}
                  >
                    <MoreVertical size={16} className="text-gray-500" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {contextMenu && (
          <FileContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            file={contextMenu.file}
            onAction={(action) => { onFileAction(action, contextMenu.file); setContextMenu(null); }}
            onClose={() => setContextMenu(null)}
          />
        )}
      </>
    );
  }

  // List view
  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-[1fr_120px_140px_40px] gap-4 px-4 py-2.5 bg-gray-50 border-b border-gray-200 text-xs text-gray-500">
          <span>Tên</span>
          <span>Kích thước</span>
          <span>Ngày chỉnh sửa</span>
          <span></span>
        </div>
        {files.map(file => (
          <div
            key={file.id}
            className={`group grid grid-cols-[1fr_120px_140px_40px] gap-4 px-4 py-2.5 items-center border-b border-gray-100 cursor-pointer transition-colors hover:bg-[#f2e0d0]/30 ${
              selectedFiles.includes(file.id) ? 'bg-[#f2e0d0]/40' : ''
            }`}
            onClick={() => dispatch(toggleSelectFile(file.id))}
            onDoubleClick={() => onFileOpen(file)}
            onContextMenu={(e) => handleContextMenu(e, file)}
          >
            <div className="flex items-center gap-3 min-w-0">
              <FileIcon type={file.type} mimeType={file.mimeType} size={20} />
              <span className="text-sm text-gray-800 truncate">{file.name}</span>
              {file.isShared && <Share2 size={14} className="text-blue-400 shrink-0" />}
              {file.isFavorite && <Star size={14} className="text-yellow-400 shrink-0" fill="currentColor" />}
            </div>
            <span className="text-sm text-gray-500">{file.type === 'folder' ? '—' : formatFileSize(file.size)}</span>
            <span className="text-sm text-gray-500">{formatDate(file.updatedAt)}</span>
            <button
              className="opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-gray-200 transition-opacity"
              onClick={(e) => { e.stopPropagation(); handleContextMenu(e, file); }}
            >
              <MoreVertical size={16} className="text-gray-500" />
            </button>
          </div>
        ))}
      </div>

      {contextMenu && (
        <FileContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          file={contextMenu.file}
          onAction={(action) => { onFileAction(action, contextMenu.file); setContextMenu(null); }}
          onClose={() => setContextMenu(null)}
        />
      )}
    </>
  );
}