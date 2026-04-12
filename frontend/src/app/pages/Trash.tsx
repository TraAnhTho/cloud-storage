import React, { useEffect, useState } from 'react';
import { Trash2, RotateCcw, AlertTriangle, X } from 'lucide-react';
import { FileItem, getTrashFiles, restoreFile, permanentDeleteFile, emptyTrash } from '../api/fileService';
import { formatFileSize, formatDate } from '../utils/fileUtils';
import FileIcon from '../components/files/FileIcon';
import { toast } from 'sonner';

export default function Trash() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showConfirmEmpty, setShowConfirmEmpty] = useState(false);

  const loadTrash = async () => {
    setIsLoading(true);
    try {
      const data = await getTrashFiles();
      setFiles(data);
    } catch { toast.error('Không thể tải thùng rác'); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { loadTrash(); }, []);

  const handleRestore = async (file: FileItem) => {
    try {
      await restoreFile(file.id);
      setFiles(prev => prev.filter(f => f.id !== file.id));
      toast.success(`Đã khôi phục "${file.name}"`);
    } catch { toast.error('Không thể khôi phục'); }
  };

  const handleDelete = async (file: FileItem) => {
    try {
      await permanentDeleteFile(file.id);
      setFiles(prev => prev.filter(f => f.id !== file.id));
      toast.success(`Đã xóa vĩnh viễn "${file.name}"`);
    } catch { toast.error('Không thể xóa'); }
  };

  const handleEmptyTrash = async () => {
    try {
      await emptyTrash();
      setFiles([]);
      setShowConfirmEmpty(false);
      toast.success('Đã dọn sạch thùng rác');
    } catch { toast.error('Không thể dọn thùng rác'); }
  };

  return (
    <div className="flex-1 p-6 overflow-auto" style={{ background: 'linear-gradient(135deg, #faf6f2 0%, #f0e8f4 50%, #e8eef6 100%)' }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl text-gray-900 flex items-center gap-2">
            <Trash2 size={24} className="text-gray-500" />
            Thùng rác
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Các tệp trong thùng rác sẽ bị xóa vĩnh viễn sau 30 ngày
          </p>
        </div>
        {files.length > 0 && (
          <button
            onClick={() => setShowConfirmEmpty(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
          >
            <Trash2 size={16} /> Dọn sạch thùng rác
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-gray-400">Đang tải...</div>
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <Trash2 size={48} className="mb-4 text-gray-300" />
          <p className="text-lg text-gray-500">Thùng rác trống</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-[1fr_120px_140px_100px] gap-4 px-4 py-2.5 bg-gray-50 border-b border-gray-200 text-xs text-gray-500">
            <span>Tên</span>
            <span>Kích thước</span>
            <span>Ngày xóa</span>
            <span className="text-right">Hành động</span>
          </div>
          {files.map(file => (
            <div key={file.id} className="group grid grid-cols-[1fr_120px_140px_100px] gap-4 px-4 py-2.5 items-center border-b border-gray-100 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <FileIcon type={file.type} mimeType={file.mimeType} size={20} />
                <span className="text-sm text-gray-800 truncate">{file.name}</span>
              </div>
              <span className="text-sm text-gray-500">{file.type === 'folder' ? '—' : formatFileSize(file.size)}</span>
              <span className="text-sm text-gray-500">{file.deletedAt ? formatDate(file.deletedAt) : '—'}</span>
              <div className="flex items-center justify-end gap-1">
                <button
                  onClick={() => handleRestore(file)}
                  className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Khôi phục"
                >
                  <RotateCcw size={16} />
                </button>
                <button
                  onClick={() => handleDelete(file)}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Xóa vĩnh viễn"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirm empty trash dialog */}
      {showConfirmEmpty && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowConfirmEmpty(false)}>
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle size={20} className="text-red-600" />
              </div>
              <h3 className="text-lg text-gray-900">Dọn sạch thùng rác?</h3>
            </div>
            <p className="text-sm text-gray-600 mb-6">
              Tất cả {files.length} mục trong thùng rác sẽ bị xóa vĩnh viễn. Hành động này không thể hoàn tác.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowConfirmEmpty(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Hủy</button>
              <button onClick={handleEmptyTrash} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Xóa tất cả</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}