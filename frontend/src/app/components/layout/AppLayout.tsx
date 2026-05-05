import React, { useState } from 'react';
import { Outlet, Navigate, useNavigate, useLocation } from 'react-router';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store/store';
import { logout } from '../../store/authSlice';
import { Cloud, HardDrive, Clock, Wrench, Trash2, LogOut, Search, Plus, Upload, FolderPlus, UserCog, Settings, Sparkles, Star, Heart } from 'lucide-react';

export default function AppLayout() {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [showNewMenu, setShowNewMenu] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navItems = [
    { icon: <HardDrive size={20} />, label: 'Drive của tôi', path: '/' },
    { icon: <Clock size={20} />, label: 'Gần đây', path: '/recent' },
    { icon: <Star size={20} />, label: 'Quan trọng', path: '/starred' },
    { icon: <Heart size={20} />, label: 'Yêu thích', path: '/favorites' },
    { icon: <Wrench size={20} />, label: 'Tiện ích', path: '/utilities' },
    { icon: <Trash2 size={20} />, label: 'Thùng rác', path: '/trash' },
  ];

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'linear-gradient(135deg, #faf6f2 0%, #f5eff8 50%, #edf1f7 100%)' }}>
      {/* Sidebar */}
      <aside className="w-64 bg-white/60 backdrop-blur-md border-r border-[#6E88B0]/10 flex flex-col shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-[#6E88B0]/10">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center mr-2.5 shadow-md"
            style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
          >
            <Cloud className="w-5 h-5 text-white" strokeWidth={2.2} />
          </div>
          <div className="leading-tight">
            <div className="text-[#2d2a35] tracking-tight" style={{ fontFamily: 'ui-serif, Georgia, serif', letterSpacing: '-0.02em' }}>
              <span className="text-xl">Clouddy</span>
            </div>
            <div className="text-[10px] text-[#717182] tracking-widest uppercase -mt-0.5">Cloud Storage</div>
          </div>
        </div>

        <div className="p-4">
          <div className="relative mb-6">
            <button
              onClick={() => setShowNewMenu(!showNewMenu)}
              className="w-full text-white rounded-xl p-3 flex items-center justify-center shadow-md hover:shadow-lg transition-all"
              style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
            >
              <Plus size={18} className="mr-2" />
              <span className="text-sm">Mới</span>
            </button>
            {showNewMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowNewMenu(false)} />
                <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-[#6E88B0]/10 py-1.5 z-20">
                  <button
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#2d2a35] hover:bg-[#f2e0d0]/40 transition-colors"
                    onClick={() => { setShowNewMenu(false); navigate('/'); }}
                  >
                    <FolderPlus size={18} className="text-[#6E88B0]" /> Thư mục mới
                  </button>
                  <button
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[#2d2a35] hover:bg-[#f2e0d0]/40 transition-colors"
                    onClick={() => {
                      setShowNewMenu(false);
                      document.getElementById('file-upload-input')?.click();
                    }}
                  >
                    <Upload size={18} className="text-[#6E88B0]" /> Tải tệp lên
                  </button>
                </div>
              </>
            )}
          </div>

          <nav className="space-y-1">
            {navItems.map(item => {
              const active = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center px-3 py-2.5 text-sm rounded-xl transition-all ${
                    active
                      ? 'text-white shadow-md'
                      : 'text-[#2d2a35] hover:bg-[#f2e0d0]/40'
                  }`}
                  style={active ? { background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' } : undefined}
                >
                  <span className={`mr-3 ${active ? 'text-white' : 'text-[#6E88B0]'}`}>{item.icon}</span>
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-[#6E88B0]/10">
          <div className="flex items-center mb-4 cursor-pointer hover:bg-[#f2e0d0]/40 rounded-xl p-2 -mx-2 transition-all" onClick={() => navigate('/account')}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white mr-3 shrink-0" style={{ background: 'linear-gradient(135deg, #f2e0d0, #6E88B0)' }}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-[#2d2a35] truncate">{user?.name}</p>
              <p className="text-xs text-[#717182] truncate">{user?.email}</p>
            </div>
            <Settings size={16} className="text-[#717182] shrink-0" />
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-xs text-[#717182] mb-1">
              <span>Đã dùng 1.5 GB</span>
              <span>15 GB</span>
            </div>
            <div className="w-full bg-[#f2e0d0] rounded-full h-1.5">
              <div className="h-1.5 rounded-full" style={{ width: '10%', background: 'linear-gradient(90deg, #f2e0d0, #6E88B0)' }} />
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center text-sm text-[#717182] hover:text-red-600 transition-colors px-2 py-2 rounded-md hover:bg-red-50"
          >
            <LogOut size={16} className="mr-2" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/60 backdrop-blur-md border-b border-[#6E88B0]/10 flex items-center justify-between px-6 shrink-0">
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-[#6E88B0]" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-[#6E88B0]/10 rounded-full bg-white/80 text-[#2d2a35] placeholder-[#717182] focus:outline-none focus:ring-2 focus:ring-[#6E88B0]/30 focus:border-[#6E88B0] sm:text-sm transition-all"
                placeholder="Tìm kiếm trong Drive"
              />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
