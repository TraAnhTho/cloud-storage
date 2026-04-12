import React, { useState } from 'react';
import { FileItem, createShareLink } from '../../api/fileService';
import { X, Link2, Copy, Check, Lock, Clock, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { copyToClipboard } from '../../utils/fileUtils';

interface ShareDialogProps {
  file: FileItem;
  onClose: () => void;
}

export default function ShareDialog({ file, onClose }: ShareDialogProps) {
  const [shareUrl, setShareUrl] = useState('');
  const [password, setPassword] = useState('');
  const [usePassword, setUsePassword] = useState(false);
  const [expiresHours, setExpiresHours] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCreateLink = async () => {
    setIsLoading(true);
    try {
      const result = await createShareLink(
        file.id,
        usePassword ? password : undefined,
        expiresHours > 0 ? expiresHours : undefined
      );
      setShareUrl(result.shareUrl);
      toast.success('Đã tạo link chia sẻ!');
    } catch {
      toast.error('Không thể tạo link chia sẻ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (await copyToClipboard(shareUrl)) {
      setCopied(true);
      toast.success('Đã sao chép link!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Share2 size={20} className="text-[#6E88B0]" />
            <h3 className="text-lg text-gray-900">Chia sẻ "{file.name}"</h3>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Password option */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={usePassword}
                onChange={e => setUsePassword(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded border-gray-300"
              />
              <Lock size={16} className="text-gray-500" />
              <span className="text-sm text-gray-700">Bảo vệ bằng mật khẩu</span>
            </label>
            {usePassword && (
              <input
                type="text"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            )}
          </div>

          {/* Expiration */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Clock size={16} className="text-gray-500" />
              <span className="text-sm text-gray-700">Thời hạn</span>
            </div>
            <select
              value={expiresHours}
              onChange={e => setExpiresHours(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
            >
              <option value={0}>Không giới hạn</option>
              <option value={1}>1 giờ</option>
              <option value={24}>1 ngày</option>
              <option value={168}>7 ngày</option>
              <option value={720}>30 ngày</option>
            </select>
          </div>

          {/* Generate button */}
          {!shareUrl && (
            <button
              onClick={handleCreateLink}
              disabled={isLoading || (usePassword && !password)}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-white rounded-lg transition-colors disabled:opacity-50 text-sm"
              style={{ background: 'linear-gradient(135deg, #6E88B0, #8da3c4)' }}
            >
              <Link2 size={16} />
              {isLoading ? 'Đang tạo...' : 'Tạo link chia sẻ'}
            </button>
          )}

          {/* Share URL */}
          {shareUrl && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={shareUrl}
                  className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700"
                />
                <button
                  onClick={handleCopy}
                  className="px-3 py-2 text-white rounded-lg transition-colors"
                  style={{ background: 'linear-gradient(135deg, #6E88B0, #8da3c4)' }}
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
              {usePassword && (
                <p className="text-xs text-gray-500 flex items-center gap-1">
                  <Lock size={12} /> Mật khẩu: {password}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}