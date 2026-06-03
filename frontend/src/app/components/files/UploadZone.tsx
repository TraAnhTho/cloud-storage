import React, { useState, useCallback, useRef } from 'react';
import { Upload, X, CheckCircle, AlertCircle, FileUp } from 'lucide-react';
import { FileItem } from '../../api/fileService';
import DuplicateConfirmDialog from './DuplicateConfirmDialog';

interface UploadItem {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
}

interface UploadZoneProps {
  onUpload: (files: File[]) => Promise<void>;
  existingFiles?: FileItem[];
  children?: React.ReactNode;
}

export default function UploadZone({ onUpload, existingFiles = [], children }: UploadZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [showPanel, setShowPanel] = useState(false);
  const [duplicateInfo, setDuplicateInfo] = useState<{
    duplicates: { file: File; existingName: string }[];
    nonDuplicates: File[];
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (e.currentTarget === e.target || !e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  }, []);

  const doUpload = useCallback(async (files: File[]) => {
    if (files.length === 0) return;

    const items: UploadItem[] = files.map(f => ({ file: f, progress: 0, status: 'uploading' as const }));
    setUploads(prev => [...items, ...prev]);
    setShowPanel(true);

    try {
      await onUpload(files);
      setUploads(prev =>
        prev.map(u => files.includes(u.file) ? { ...u, progress: 100, status: 'done' as const } : u)
      );
    } catch {
      setUploads(prev =>
        prev.map(u => files.includes(u.file) ? { ...u, status: 'error' as const } : u)
      );
    }
  }, [onUpload]);

  const processFiles = useCallback(async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    // Kiểm tra trùng tên với file đã có trong Drive
    const existingNames = new Set(existingFiles.filter(f => f.type === 'file').map(f => f.name.toLowerCase()));
    const duplicates = files
      .filter(f => existingNames.has(f.name.toLowerCase()))
      .map(f => ({ file: f, existingName: f.name }));
    const nonDuplicates = files.filter(f => !existingNames.has(f.name.toLowerCase()));

    if (duplicates.length > 0) {
      // Hiển thị dialog hỏi người dùng
      setDuplicateInfo({ duplicates, nonDuplicates });
    } else {
      // Không có trùng → tải lên luôn
      await doUpload(files);
    }
  }, [existingFiles, doUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) processFiles(e.target.files);
    e.target.value = '';
  };

  const handleDuplicateConfirm = async (filesToUpload: File[]) => {
    setDuplicateInfo(null);
    await doUpload(filesToUpload);
  };

  const handleDuplicateCancel = () => {
    setDuplicateInfo(null);
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div
      className="relative flex-1 flex flex-col"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {children}

      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileSelect}
        id="file-upload-input"
      />

      {/* Drag overlay */}
      {isDragOver && (
        <div className="absolute inset-0 z-40 border-2 border-dashed border-[#6E88B0] rounded-xl flex flex-col items-center justify-center backdrop-blur-sm" style={{ background: 'rgba(110, 136, 176, 0.08)' }}>
          <Upload size={48} className="text-[#6E88B0] mb-3" />
          <p className="text-lg text-[#6E88B0]">Thả tệp vào đây để tải lên</p>
          <p className="text-sm text-[#6E88B0]/70 mt-1">Hỗ trợ đa tệp tin</p>
        </div>
      )}

      {/* Duplicate confirm dialog */}
      {duplicateInfo && (
        <DuplicateConfirmDialog
          duplicates={duplicateInfo.duplicates}
          nonDuplicates={duplicateInfo.nonDuplicates}
          onConfirm={handleDuplicateConfirm}
          onCancel={handleDuplicateCancel}
        />
      )}

      {/* Upload progress panel */}
      {showPanel && uploads.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
            <span className="text-sm text-gray-700">
              <FileUp size={16} className="inline mr-2" />
              Đang tải lên ({uploads.filter(u => u.status === 'done').length}/{uploads.length})
            </span>
            <button onClick={() => { setShowPanel(false); setUploads([]); }} className="text-gray-400 hover:text-gray-600">
              <X size={16} />
            </button>
          </div>
          <div className="max-h-48 overflow-y-auto">
            {uploads.map((item, i) => (
              <div key={i} className="px-4 py-2.5 border-b border-gray-50 last:border-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-700 truncate flex-1 mr-2">{item.file.name}</span>
                  {item.status === 'done' && <CheckCircle size={16} className="text-green-500 shrink-0" />}
                  {item.status === 'error' && <AlertCircle size={16} className="text-red-500 shrink-0" />}
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        item.status === 'error' ? 'bg-red-400' : item.status === 'done' ? 'bg-green-400' : 'bg-blue-500'
                      }`}
                      style={{ width: `${item.status === 'done' ? 100 : item.status === 'uploading' ? 60 : 0}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 shrink-0">{formatSize(item.file.size)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}