import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { toggleSelectFile } from '../../store/fileSlice';
import { formatFileSize, formatDate } from '../../utils/fileUtils';
import FileIcon from './FileIcon';
import FileContextMenu from './FileContextMenu';
import { FileItem } from '../../api/fileService';
import { MoreVertical, Star, Share2, FolderOpen } from 'lucide-react';

interface FileListProps {
  files: FileItem[];
  viewMode: 'grid' | 'list';
  onFileOpen: (file: FileItem) => void;
  onFileAction: (action: string, file: FileItem) => void;
}

const thumbPalettes = [
  'linear-gradient(135deg, #fbe7d7 0%, #f2e0d0 100%)',
  'linear-gradient(135deg, #e3ecfa 0%, #c9d2e3 100%)',
  'linear-gradient(135deg, #f5e9f7 0%, #e8d5e8 100%)',
  'linear-gradient(135deg, #e8f0e3 0%, #d4e0ca 100%)',
  'linear-gradient(135deg, #fef3e7 0%, #fde4c2 100%)',
  'linear-gradient(135deg, #e7f3fa 0%, #c5dff0 100%)',
];

const folderPalettes = [
  'linear-gradient(135deg, #fbe7d7 0%, #f2e0d0 100%)',
  'linear-gradient(135deg, #e3ecfa 0%, #c9d2e3 100%)',
  'linear-gradient(135deg, #f5e9f7 0%, #e8d5e8 100%)',
  'linear-gradient(135deg, #e8f0e3 0%, #d4e0ca 100%)',
];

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
      <div className="flex-1 flex flex-col items-center justify-center py-20 rounded-3xl bg-white/60 backdrop-blur-sm border border-white/60">
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center mb-4 shadow-md"
          style={{ background: 'linear-gradient(135deg, #f2e0d0 0%, #a8c9e8 100%)' }}
        >
          <FolderOpen size={36} className="text-white" strokeWidth={1.5} />
        </div>
        <p className="text-[#2d2a35]">Chưa có tệp nào</p>
        <p className="text-sm text-[#717182] mt-1">Kéo thả tệp hoặc nhấn "Tải tệp lên"</p>
      </div>
    );
  }

  if (viewMode === 'grid') {
    return (
      <>
        {folders.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm text-[#2d2a35] mb-3 px-1 tracking-tight">Thư mục</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {folders.map((folder, i) => {
                const selected = selectedFiles.includes(folder.id);
                return (
                  <div
                    key={folder.id}
                    className={`group relative flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition-all hover:shadow-md hover:scale-[1.02] ${
                      selected ? 'ring-2 ring-[#6E88B0]/40 border-transparent' : 'border-white/70'
                    }`}
                    style={{ background: folderPalettes[i % folderPalettes.length] }}
                    onClick={() => dispatch(toggleSelectFile(folder.id))}
                    onDoubleClick={() => onFileOpen(folder)}
                    onContextMenu={(e) => handleContextMenu(e, folder)}
                  >
                    <div className="w-9 h-9 rounded-xl bg-white/70 backdrop-blur-sm flex items-center justify-center shrink-0">
                      <FileIcon type="folder" size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#2d2a35] truncate">{folder.name}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {folder.isShared && <Share2 size={10} className="text-[#6E88B0]" />}
                        {folder.isFavorite && <Star size={10} className="text-yellow-500" fill="currentColor" />}
                      </div>
                    </div>
                    <button
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-full bg-white/80 hover:bg-white shadow-sm transition-all"
                      onClick={(e) => { e.stopPropagation(); handleContextMenu(e, folder); }}
                    >
                      <MoreVertical size={14} className="text-[#2d2a35]" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {fileItems.length > 0 && (
          <div>
            <h3 className="text-sm text-[#2d2a35] mb-3 px-1 tracking-tight">Tệp</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {fileItems.map((file, i) => {
                const selected = selectedFiles.includes(file.id);
                return (
                  <div
                    key={file.id}
                    className={`group relative flex flex-col rounded-2xl bg-white/80 backdrop-blur-sm border cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02] ${
                      selected ? 'ring-2 ring-[#6E88B0]/40 border-transparent' : 'border-white/70'
                    }`}
                    onClick={() => dispatch(toggleSelectFile(file.id))}
                    onDoubleClick={() => onFileOpen(file)}
                    onContextMenu={(e) => handleContextMenu(e, file)}
                  >
                    <div
                      className="h-32 rounded-t-2xl flex items-center justify-center overflow-hidden relative"
                      style={{ background: file.thumbnailUrl ? undefined : thumbPalettes[i % thumbPalettes.length] }}
                    >
                      {file.thumbnailUrl ? (
                        <img 
                          src={file.thumbnailUrl} 
                          alt={file.name} 
                          className="w-full h-full object-cover" 
                          onError={(e) => {
                            (e.target as HTMLImageElement).parentElement?.classList.add('hide-image');
                          }}
                        />
                      ) : null}
                      <div className="w-14 h-14 rounded-2xl bg-white/70 backdrop-blur-sm flex items-center justify-center shadow-sm fallback-icon">
                        <FileIcon type="file" mimeType={file.mimeType} size={28} />
                      </div>
                      <style>{`
                        .hide-image img { display: none; }
                        .hide-image .fallback-icon { display: flex !important; }
                        div:not(.hide-image) > img + .fallback-icon { display: none; }
                      `}</style>
                      {file.isFavorite && (
                        <span className="absolute top-1.5 left-1.5 w-6 h-6 rounded-full bg-white/90 flex items-center justify-center">
                          <Star size={12} className="text-yellow-500" fill="currentColor" />
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-sm text-[#2d2a35] truncate">{file.name}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-xs text-[#717182]">{formatFileSize(file.size)}</span>
                        {file.isShared && <Share2 size={11} className="text-[#6E88B0]" />}
                      </div>
                    </div>
                    <button
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 rounded-full bg-white/90 hover:bg-white shadow-md transition-all"
                      onClick={(e) => { e.stopPropagation(); handleContextMenu(e, file); }}
                    >
                      <MoreVertical size={14} className="text-[#2d2a35]" />
                    </button>
                  </div>
                );
              })}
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
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/70 shadow-sm overflow-hidden">
        <div
          className="grid grid-cols-[1fr_120px_140px_40px] gap-4 px-5 py-3 border-b border-[#6E88B0]/10 text-xs text-[#717182]"
          style={{ background: 'linear-gradient(135deg, #faf6f2 0%, #f0e8f4 100%)' }}
        >
          <span>Tên</span>
          <span>Kích thước</span>
          <span>Ngày chỉnh sửa</span>
          <span></span>
        </div>
        {files.map((file, i) => {
          const selected = selectedFiles.includes(file.id);
          return (
            <div
              key={file.id}
              className={`group grid grid-cols-[1fr_120px_140px_40px] gap-4 px-5 py-3 items-center border-b border-[#6E88B0]/5 cursor-pointer transition-all hover:bg-gradient-to-r hover:from-[#f2e0d0]/30 hover:to-[#c9d2e3]/30 ${
                selected ? 'bg-gradient-to-r from-[#f2e0d0]/50 to-[#c9d2e3]/50' : i % 2 === 1 ? 'bg-[#faf6f2]/40' : ''
              }`}
              onClick={() => dispatch(toggleSelectFile(file.id))}
              onDoubleClick={() => onFileOpen(file)}
              onContextMenu={(e) => handleContextMenu(e, file)}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-sm border border-[#6E88B0]/10">
                  <FileIcon type={file.type} mimeType={file.mimeType} size={18} />
                </div>
                <span className="text-sm text-[#2d2a35] truncate">{file.name}</span>
                {file.isShared && <Share2 size={13} className="text-[#6E88B0] shrink-0" />}
                {file.isFavorite && <Star size={13} className="text-yellow-500 shrink-0" fill="currentColor" />}
              </div>
              <span className="text-sm text-[#717182]">{file.type === 'folder' ? '—' : formatFileSize(file.size)}</span>
              <span className="text-sm text-[#717182]">{formatDate(file.updatedAt)}</span>
              <button
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-full bg-white hover:bg-[#f2e0d0]/60 shadow-sm transition-all"
                onClick={(e) => { e.stopPropagation(); handleContextMenu(e, file); }}
              >
                <MoreVertical size={16} className="text-[#2d2a35]" />
              </button>
            </div>
          );
        })}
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
