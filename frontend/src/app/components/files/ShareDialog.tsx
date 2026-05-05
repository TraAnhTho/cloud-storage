import React, { useState } from 'react';
import { FileItem, createShareLink } from '../../api/fileService';
import { X, Link2, Copy, Check, Lock, Clock, Share2, Users, Mail, Trash2, FileIcon as FileIconLucide } from 'lucide-react';
import { toast } from 'sonner';
import { copyToClipboard } from '../../utils/fileUtils';

interface ShareDialogProps {
  file: FileItem;
  onClose: () => void;
}

interface SharedPerson {
  id: string;
  name: string;
  email: string;
  role: 'viewer' | 'editor';
  avatarBg: string;
}

const mockSharedPeople: SharedPerson[] = [
  { id: 'p1', name: 'Trần Minh Khoa', email: 'khoa.tran@example.com', role: 'editor', avatarBg: 'linear-gradient(135deg, #ff9a8b, #ff6a88)' },
  { id: 'p2', name: 'Lê Thị Hương', email: 'huong.le@example.com', role: 'viewer', avatarBg: 'linear-gradient(135deg, #a8c9e8, #6E88B0)' },
  { id: 'p3', name: 'Nguyễn Hoàng Nam', email: 'nam.nguyen@example.com', role: 'viewer', avatarBg: 'linear-gradient(135deg, #b06eaf, #c98dc5)' },
];

export default function ShareDialog({ file, onClose }: ShareDialogProps) {
  const [shareUrl, setShareUrl] = useState('');
  const [password, setPassword] = useState('');
  const [usePassword, setUsePassword] = useState(false);
  const [expiresHours, setExpiresHours] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [people, setPeople] = useState<SharedPerson[]>(mockSharedPeople);
  const [emailInput, setEmailInput] = useState('');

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

  const handleInvite = () => {
    const email = emailInput.trim();
    if (!email || !email.includes('@')) {
      toast.error('Vui lòng nhập email hợp lệ');
      return;
    }
    const palettes = [
      'linear-gradient(135deg, #7fae6b, #9cc688)',
      'linear-gradient(135deg, #f2c5c5, #c9a9d9)',
      'linear-gradient(135deg, #a8d4e8, #6E88B0)',
    ];
    const newPerson: SharedPerson = {
      id: `p-${Date.now()}`,
      name: email.split('@')[0],
      email,
      role: 'viewer',
      avatarBg: palettes[people.length % palettes.length],
    };
    setPeople(prev => [...prev, newPerson]);
    setEmailInput('');
    toast.success(`Đã mời ${email}`);
  };

  const handleRemovePerson = (id: string) => {
    setPeople(prev => prev.filter(p => p.id !== id));
    toast.success('Đã xoá quyền truy cập');
  };

  const handleToggleRole = (id: string) => {
    setPeople(prev =>
      prev.map(p => (p.id === id ? { ...p, role: p.role === 'viewer' ? 'editor' : 'viewer' } : p))
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Gradient header */}
        <div
          className="relative px-6 py-5 overflow-hidden"
          style={{ background: 'linear-gradient(120deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #f2e0d0 100%)' }}
        >
          <div
            className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-50"
            style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)' }}
          />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center shrink-0">
                <Share2 size={20} className="text-[#2d2a35]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[#2d2a35] tracking-tight truncate">Chia sẻ</h3>
                <p className="text-xs text-[#2d2a35]/70 truncate flex items-center gap-1">
                  <FileIconLucide size={11} />
                  {file.name}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-white/40 rounded-full transition-colors shrink-0">
              <X size={18} className="text-[#2d2a35]" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Invite by email */}
          <div>
            <label className="text-xs text-[#717182] mb-1.5 flex items-center gap-1.5">
              <Mail size={12} /> Mời qua email
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                value={emailInput}
                onChange={e => setEmailInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleInvite()}
                placeholder="ten@example.com"
                className="flex-1 px-3 py-2 border border-[#6E88B0]/15 rounded-xl text-sm bg-[#faf6f2]/50 focus:ring-2 focus:ring-[#6E88B0]/30 focus:border-[#6E88B0] outline-none transition-all"
              />
              <button
                onClick={handleInvite}
                className="px-4 py-2 text-white rounded-xl text-sm shadow-sm hover:shadow-md transition-all"
                style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
              >
                Mời
              </button>
            </div>
          </div>

          {/* Shared-with list */}
          {people.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#717182] flex items-center gap-1.5">
                  <Users size={12} /> Đã chia sẻ với ({people.length})
                </span>
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {people.map(p => (
                  <div
                    key={p.id}
                    className="group flex items-center gap-3 p-2 rounded-xl hover:bg-[#faf6f2] transition-colors"
                  >
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm shrink-0 shadow-sm"
                      style={{ background: p.avatarBg }}
                    >
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#2d2a35] truncate">{p.name}</p>
                      <p className="text-xs text-[#717182] truncate">{p.email}</p>
                    </div>
                    <button
                      onClick={() => handleToggleRole(p.id)}
                      className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                        p.role === 'editor'
                          ? 'bg-[#6E88B0] text-white'
                          : 'bg-[#f2e0d0] text-[#2d2a35] hover:bg-[#e8d5c4]'
                      }`}
                    >
                      {p.role === 'editor' ? 'Chỉnh sửa' : 'Xem'}
                    </button>
                    <button
                      onClick={() => handleRemovePerson(p.id)}
                      className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 text-[#717182] transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-[#6E88B0]/10" />

          {/* Link options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2 cursor-pointer p-2.5 rounded-xl border border-[#6E88B0]/15 hover:bg-[#faf6f2] transition-colors">
              <input
                type="checkbox"
                checked={usePassword}
                onChange={e => setUsePassword(e.target.checked)}
                className="w-4 h-4 accent-[#6E88B0] rounded"
              />
              <Lock size={14} className="text-[#6E88B0]" />
              <span className="text-xs text-[#2d2a35]">Mật khẩu</span>
            </label>
            <div className="flex items-center gap-2 p-2.5 rounded-xl border border-[#6E88B0]/15">
              <Clock size={14} className="text-[#6E88B0]" />
              <select
                value={expiresHours}
                onChange={e => setExpiresHours(Number(e.target.value))}
                className="flex-1 text-xs bg-transparent outline-none text-[#2d2a35]"
              >
                <option value={0}>Không hết hạn</option>
                <option value={1}>1 giờ</option>
                <option value={24}>1 ngày</option>
                <option value={168}>7 ngày</option>
                <option value={720}>30 ngày</option>
              </select>
            </div>
          </div>

          {usePassword && (
            <input
              type="text"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu bảo vệ"
              className="w-full px-3 py-2 border border-[#6E88B0]/15 rounded-xl text-sm bg-[#faf6f2]/50 focus:ring-2 focus:ring-[#6E88B0]/30 focus:border-[#6E88B0] outline-none"
            />
          )}

          {/* Generate button */}
          {!shareUrl && (
            <button
              onClick={handleCreateLink}
              disabled={isLoading || (usePassword && !password)}
              className="w-full flex items-center justify-center gap-2 py-3 text-white rounded-xl transition-all disabled:opacity-50 text-sm shadow-md hover:shadow-lg hover:scale-[1.01]"
              style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
            >
              <Link2 size={16} />
              {isLoading ? 'Đang tạo...' : 'Tạo link chia sẻ'}
            </button>
          )}

          {/* Share URL */}
          {shareUrl && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={shareUrl}
                  className="flex-1 px-3 py-2.5 bg-[#faf6f2] border border-[#6E88B0]/15 rounded-xl text-xs text-[#2d2a35]"
                />
                <button
                  onClick={handleCopy}
                  className="px-3 py-2.5 text-white rounded-xl transition-all shadow-sm hover:shadow-md"
                  style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
              {usePassword && (
                <p className="text-xs text-[#717182] flex items-center gap-1">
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
