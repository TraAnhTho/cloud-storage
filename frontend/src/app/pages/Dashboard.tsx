import React, { useEffect, useState, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import {
  fetchFiles, createFolder, renameFile, deleteFile, uploadFiles,
  setViewMode, clearSelection, toggleStarred, toggleFavorite,
} from '../store/fileSlice';
import { FileItem, downloadFile } from '../api/fileService';
import { toast } from 'sonner';
import { Upload, FolderPlus, LayoutGrid, List, ChevronRight } from 'lucide-react';
import FileList from '../components/files/FileList';
import UploadZone from '../components/files/UploadZone';
import PreviewModal from '../components/files/PreviewModal';
import ShareDialog from '../components/files/ShareDialog';
import CreateFolderDialog from '../components/files/CreateFolderDialog';
import RenameDialog from '../components/files/RenameDialog';
import QuickAccess from '../components/files/QuickAccess';
import CategoryFilesDialog from '../components/files/CategoryFilesDialog';
import HeroBanner from '../components/layout/HeroBanner';

type CategoryKey = 'images' | 'videos' | 'audio' | 'documents' | 'zip';

export default function Dashboard() {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { files, viewMode, isLoading } = useSelector((state: RootState) => state.files);

  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [shareFile, setShareFile] = useState<FileItem | null>(null);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [renameTarget, setRenameTarget] = useState<FileItem | null>(null);
  const [folderStack, setFolderStack] = useState<{ id?: string; name: string }[]>([{ name: 'Drive của tôi' }]);
  const [categoryOpen, setCategoryOpen] = useState<CategoryKey | null>(null);

  const currentFolderId = folderStack.length > 1 ? folderStack[folderStack.length - 1].id : undefined;

  useEffect(() => {
    dispatch(fetchFiles(currentFolderId));
  }, [dispatch, currentFolderId]);

  const handleFileOpen = (file: FileItem) => {
    if (file.type === 'folder') {
      setFolderStack(prev => [...prev, { id: file.id, name: file.name }]);
      dispatch(clearSelection());
    } else {
      setPreviewFile(file);
    }
  };

  const handleBreadcrumbClick = (index: number) => {
    setFolderStack(prev => prev.slice(0, index + 1));
    dispatch(clearSelection());
  };

  const handleFileAction = (action: string, file: FileItem) => {
    switch (action) {
      case 'preview': setPreviewFile(file); break;
      case 'share': setShareFile(file); break;
      case 'rename': setRenameTarget(file); break;
      case 'download': downloadFile(file.id, file.name); break;
      case 'favorite': 
        dispatch(toggleFavorite(file.id)).then(() => toast.success(file.isFavorite ? 'Đã bỏ yêu thích' : 'Đã thêm yêu thích')); 
        break;
      case 'star': 
        dispatch(toggleStarred(file.id)).then(() => toast.success(file.isStarred ? 'Đã bỏ gắn sao' : 'Đã gắn sao')); 
        break;
      case 'delete':
        dispatch(deleteFile(file.id)).then(() => toast.success('Đã chuyển vào thùng rác'));
        break;
    }
  };

  const handleCreateFolder = (name: string) => {
    dispatch(createFolder({ name, parentId: currentFolderId })).then(() => {
      toast.success('Đã tạo thư mục mới');
      setShowCreateFolder(false);
    });
  };

  const handleRename = (newName: string) => {
    if (renameTarget) {
      dispatch(renameFile({ fileId: renameTarget.id, newName })).then(() => {
        toast.success('Đã đổi tên thành công');
        setRenameTarget(null);
      });
    }
  };

  const handleUpload = useCallback(async (fileList: File[]) => {
    try {
      const results = await dispatch(uploadFiles({ files: fileList, parentId: currentFolderId })).unwrap();
      const successCount = results.filter((r: any) => r.success).length;
      const failCount = results.length - successCount;
      
      if (successCount > 0) {
        toast.success(`Đã tải lên ${successCount} tệp thành công`);
      }
      
      if (failCount > 0) {
        results.filter((r: any) => !r.success).forEach((r: any) => {
          toast.error(r.message || 'Lỗi tải lên một số tệp');
        });
      }
    } catch (err: any) {
      toast.error(err.message || 'Lỗi hệ thống khi tải lên');
    }
  }, [dispatch, currentFolderId]);

  return (
    <UploadZone onUpload={handleUpload} existingFiles={files}>
      <div className="flex-1 p-6 overflow-auto" style={{ background: 'linear-gradient(135deg, #faf6f2 0%, #f0e8f4 50%, #e8eef6 100%)' }}>
        {/* Hero banner — only on root folder */}
        {folderStack.length === 1 && (
          <HeroBanner
            userName={user?.name}
            onUpload={() => document.getElementById('file-upload-input')?.click()}
          />
        )}

        {/* Quick access categories — only on root folder */}
        {folderStack.length === 1 && files.length > 0 && (
          <QuickAccess
            files={files}
            onCategoryClick={(key) => setCategoryOpen(key as CategoryKey)}
          />
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            {/* Breadcrumb */}
            <div className="flex items-center gap-1 text-sm">
              {folderStack.map((item, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <ChevronRight size={14} className="text-gray-400" />}
                  <button
                    onClick={() => handleBreadcrumbClick(i)}
                    className={`hover:text-blue-600 transition-colors ${
                      i === folderStack.length - 1 ? 'text-gray-900' : 'text-gray-500'
                    }`}
                  >
                    {item.name}
                  </button>
                </React.Fragment>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {isLoading ? 'Đang tải...' : `${files.length} mục`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View toggle */}
            <div className="flex bg-gray-100 rounded-lg p-0.5">
              <button
                onClick={() => dispatch(setViewMode('grid'))}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-[#6E88B0]' : 'text-[#717182] hover:text-[#2d2a35]'}`}
              >
                <LayoutGrid size={18} />
              </button>
              <button
                onClick={() => dispatch(setViewMode('list'))}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-[#6E88B0]' : 'text-[#717182] hover:text-[#2d2a35]'}`}
              >
                <List size={18} />
              </button>
            </div>

            <button
              onClick={() => setShowCreateFolder(true)}
              className="flex items-center px-3 py-2 bg-[#f2e0d0]/50 text-[#2d2a35] rounded-lg hover:bg-[#f2e0d0] transition-colors text-sm"
            >
              <FolderPlus className="w-4 h-4 mr-1.5" />
              Thư mục mới
            </button>
            <button
              onClick={() => document.getElementById('file-upload-input')?.click()}
              className="flex items-center px-3 py-2 text-white rounded-lg hover:opacity-90 transition-all shadow-sm text-sm"
              style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
            >
              <Upload className="w-4 h-4 mr-1.5" />
              Tải tệp lên
            </button>
          </div>
        </div>

        {/* File list */}
        <FileList
          files={files}
          viewMode={viewMode}
          onFileOpen={handleFileOpen}
          onFileAction={handleFileAction}
        />
      </div>

      {/* Modals */}
      {previewFile && (
        <PreviewModal
          file={previewFile}
          onClose={() => setPreviewFile(null)}
          onDownload={() => toast.info('Tải xuống (demo)')}
          onShare={() => { setShareFile(previewFile); setPreviewFile(null); }}
        />
      )}
      {shareFile && <ShareDialog file={shareFile} onClose={() => setShareFile(null)} />}
      {showCreateFolder && <CreateFolderDialog onClose={() => setShowCreateFolder(false)} onCreate={handleCreateFolder} />}
      {renameTarget && <RenameDialog file={renameTarget} onClose={() => setRenameTarget(null)} onRename={handleRename} />}
      {categoryOpen && (
        <CategoryFilesDialog
          category={categoryOpen}
          files={files}
          onClose={() => setCategoryOpen(null)}
          onPreview={(f) => { setCategoryOpen(null); setPreviewFile(f); }}
          onShare={(f) => { setCategoryOpen(null); setShareFile(f); }}
          onDownload={(f) => toast.info(`Tải xuống "${f.name}" (demo)`)}
        />
      )}
    </UploadZone>
  );
}