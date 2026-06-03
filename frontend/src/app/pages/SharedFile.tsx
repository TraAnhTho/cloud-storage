import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { FileItem, accessSharedFile, downloadFile } from '../api/fileService';
import { FileIcon as FileIconLucide, Download, Lock, AlertCircle, FileText, Loader2 } from 'lucide-react';
import { formatFileSize, formatDate } from '../utils/fileUtils';
import FileIcon from '../components/files/FileIcon';
import PreviewModal from '../components/files/PreviewModal';
import { toast } from 'sonner';

export default function SharedFile() {
  const { token } = useParams<{ token: string }>();
  const [file, setFile] = useState<FileItem | null>(null);
  const [password, setPassword] = useState('');
  const [isLocked, setIsLocked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const fetchSharedFile = async (pass?: string) => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await accessSharedFile(token, pass);
      setFile(data);
      setIsLocked(false);
    } catch (err: any) {
      const backendMessage = err.response?.data?.error || err.response?.data?.message || err.message || '';
      if (backendMessage.toLowerCase().includes('password') || err.response?.status === 401 || err.response?.status === 403) {
        setIsLocked(true);
        if (pass) {
          toast.error('Mật khẩu không đúng!');
        }
      } else {
        setError(backendMessage || 'Không thể truy cập tệp này');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSharedFile();
  }, [token]);

  const handleAccess = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSharedFile(password);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf6f2]">
        <Loader2 className="w-8 h-8 text-[#6E88B0] animate-spin" />
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf6f2] p-4">
        <div className="bg-white rounded-3xl p-8 shadow-xl max-w-sm w-full border border-[#6E88B0]/10 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-6">
            <Lock className="text-amber-500" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-[#2d2a35] mb-2">Tệp được bảo vệ</h2>
          <p className="text-sm text-[#717182] mb-6">Vui lòng nhập mật khẩu để xem tệp này</p>
          
          <form onSubmit={handleAccess} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Mật khẩu"
              className="w-full px-4 py-3 border border-[#6E88B0]/15 rounded-xl outline-none focus:ring-2 focus:ring-[#6E88B0]/20 transition-all text-center"
              autoFocus
            />
            <button
              type="submit"
              className="w-full py-3 bg-[#6E88B0] text-white rounded-xl font-medium hover:bg-[#5a739a] transition-all shadow-md"
            >
              Truy cập
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (error || !file) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf6f2] p-4">
        <div className="bg-white rounded-3xl p-8 shadow-xl max-w-sm w-full border border-[#6E88B0]/10 text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="text-red-500" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-[#2d2a35] mb-2">Lỗi truy cập</h2>
          <p className="text-sm text-[#717182] mb-6">{error || 'Liên kết không tồn tại hoặc đã hết hạn'}</p>
          <a href="/" className="text-[#6E88B0] text-sm font-medium hover:underline">Về trang chủ</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#faf6f2] via-[#f0e8f4] to-[#e8eef6] p-4">
      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 shadow-2xl max-w-md w-full border border-white">
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-3xl bg-white shadow-lg flex items-center justify-center mb-6 border border-gray-100">
            <FileIcon type={file.type} mimeType={file.mimeType} size={48} />
          </div>
          
          <h1 className="text-xl font-bold text-[#2d2a35] mb-1 truncate w-full px-4">{file.name}</h1>
          <p className="text-xs text-[#717182] mb-8 uppercase tracking-widest font-medium">
            {file.type === 'folder' ? 'Thư mục' : formatFileSize(file.size)} · {formatDate(file.updatedAt)}
          </p>

          <div className="w-full grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                const downloadUrl = `/api/v1/share/download?token=${token}${password ? `&password=${password}` : ''}`;
                window.open(downloadUrl, '_blank');
              }}
              className="flex items-center justify-center gap-2 py-4 bg-[#6E88B0] text-white rounded-2xl font-semibold hover:bg-[#5a739a] transition-all shadow-lg hover:scale-[1.02]"
            >
              <Download size={20} />
              Tải xuống
            </button>
            <button
              onClick={() => setShowPreview(true)}
              className="flex items-center justify-center gap-2 py-4 bg-white text-[#2d2a35] border border-gray-200 rounded-2xl font-semibold hover:bg-gray-50 transition-all shadow-sm hover:scale-[1.02]"
            >
              <FileText size={20} />
              Xem trước
            </button>
          </div>

          <p className="mt-10 text-[10px] text-[#717182] flex items-center gap-1 opacity-60">
            <Lock size={10} /> Được bảo mật bởi Cloud Storage
          </p>
        </div>
      </div>

      {showPreview && file && (
        <PreviewModal
          file={file}
          onClose={() => setShowPreview(false)}
          onDownload={() => {
            const downloadUrl = `/api/v1/share/download?token=${token}${password ? `&password=${password}` : ''}`;
            window.open(downloadUrl, '_blank');
          }}
        />
      )}
    </div>
  );
}
