import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/store';
import { loginSuccess } from '../store/authSlice';
import { User, Camera, Mail, Lock, Save, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AccountSettings() {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 600));
    dispatch(loginSuccess({
      user: { id: user?.id || '', email, name },
      token: localStorage.getItem('access_token') || '',
    }));
    setIsSaving(false);
    toast.success('Cập nhật thông tin thành công!');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setIsSaving(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    toast.success('Đổi mật khẩu thành công! (demo)');
  };

  return (
    <div className="flex-1 p-6 overflow-auto" style={{ background: 'linear-gradient(135deg, #faf6f2 0%, #f0e8f4 50%, #e8eef6 100%)' }}>
      <div className="mb-8">
        <h1 className="text-2xl text-[#2d2a35] flex items-center gap-2">
          <User size={24} className="text-[#6E88B0]" />
          Chỉnh sửa tài khoản
        </h1>
        <p className="text-sm text-[#717182] mt-1">
          Quản lý thông tin cá nhân của bạn
        </p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Avatar section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-[#6E88B0]/10 p-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl shrink-0" style={{ background: 'linear-gradient(135deg, #f2e0d0, #6E88B0)' }}>
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <button className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#6E88B0] text-white flex items-center justify-center shadow-lg hover:bg-[#5a7a9e] transition-colors">
                <Camera size={14} />
              </button>
            </div>
            <div>
              <p className="text-lg text-[#2d2a35]">{user?.name}</p>
              <p className="text-sm text-[#717182]">{user?.email}</p>
              <p className="text-xs text-[#717182] mt-1">Nhấn vào biểu tượng camera để đổi ảnh đại diện</p>
            </div>
          </div>
        </div>

        {/* Profile form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-[#6E88B0]/10 p-6">
          <h3 className="text-[#2d2a35] mb-4 flex items-center gap-2">
            <User size={18} className="text-[#6E88B0]" />
            Thông tin cá nhân
          </h3>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-sm text-[#717182] mb-1.5">Họ và tên</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#6E88B0]/15 bg-white text-sm text-[#2d2a35] focus:ring-2 focus:ring-[#6E88B0]/30 focus:border-[#6E88B0] outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm text-[#717182] mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#717182]" />
                <input
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#6E88B0]/15 bg-white text-sm text-[#2d2a35] focus:ring-2 focus:ring-[#6E88B0]/30 focus:border-[#6E88B0] outline-none transition-all"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl text-white text-sm transition-all disabled:opacity-50 flex items-center gap-2"
                style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
              >
                <Save size={16} /> {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        </div>

        {/* Password form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-[#6E88B0]/10 p-6">
          <h3 className="text-[#2d2a35] mb-4 flex items-center gap-2">
            <Lock size={18} className="text-[#6E88B0]" />
            Đổi mật khẩu
          </h3>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm text-[#717182] mb-1.5">Mật khẩu hiện tại</label>
              <input
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#6E88B0]/15 bg-white text-sm text-[#2d2a35] focus:ring-2 focus:ring-[#6E88B0]/30 focus:border-[#6E88B0] outline-none transition-all"
                placeholder="Nhập mật khẩu hiện tại"
              />
            </div>
            <div>
              <label className="block text-sm text-[#717182] mb-1.5">Mật khẩu mới</label>
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#6E88B0]/15 bg-white text-sm text-[#2d2a35] focus:ring-2 focus:ring-[#6E88B0]/30 focus:border-[#6E88B0] outline-none transition-all"
                placeholder="Nhập mật khẩu mới"
              />
            </div>
            <div>
              <label className="block text-sm text-[#717182] mb-1.5">Xác nhận mật khẩu mới</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#6E88B0]/15 bg-white text-sm text-[#2d2a35] focus:ring-2 focus:ring-[#6E88B0]/30 focus:border-[#6E88B0] outline-none transition-all"
                placeholder="Nhập lại mật khẩu mới"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving || !currentPassword || !newPassword || !confirmPassword}
                className="px-5 py-2.5 rounded-xl text-white text-sm transition-all disabled:opacity-50 flex items-center gap-2"
                style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
              >
                <Lock size={16} /> {isSaving ? 'Đang đổi...' : 'Đổi mật khẩu'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
