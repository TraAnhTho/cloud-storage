import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { loginStart, loginSuccess, loginFailure } from '../store/authSlice';
import { RootState } from '../store/store';
import { Cloud, Lock, Mail } from 'lucide-react';
import * as authService from '../api/authService';
import { toast } from 'sonner';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useSelector((state: RootState) => state.auth);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(loginStart());
    
    try {
      // Gọi API login thực tế
      const response = await authService.login({ email, password });
      
      dispatch(loginSuccess({
        user: response.user,
        token: response.accessToken,
      }));
      
      toast.success('Đăng nhập thành công!');
      navigate('/');
    } catch (error: any) {
      dispatch(loginFailure());
      toast.error(error.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(loginStart());
    
    try {
      // Gọi API register
      const response = await authService.register({ email, password, name });
      
      dispatch(loginSuccess({
        user: response.user,
        token: response.accessToken,
      }));
      
      toast.success('Đăng ký thành công!');
      navigate('/');
    } catch (error: any) {
      dispatch(loginFailure());
      toast.error(error.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8" style={{ background: 'linear-gradient(135deg, #faf6f2 0%, #f0e8f4 50%, #e8eef6 100%)' }}>
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
          >
            <Cloud className="h-8 w-8 text-white" strokeWidth={2.2} />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-[#2d2a35]" style={{ fontFamily: 'ui-serif, Georgia, serif', letterSpacing: '-0.02em' }}>
          {isRegisterMode ? 'Đăng ký Clouddy' : 'Đăng nhập vào Clouddy'}
        </h2>
        <p className="mt-2 text-center text-sm text-[#717182]">
          Hệ thống lưu trữ và xử lý tệp tin
        </p>
        <p className="mt-1 text-center text-xs text-[#717182]">
          Nhập bất kỳ email/mật khẩu để đăng nhập demo
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white/80 backdrop-blur-sm py-8 px-4 shadow-lg sm:rounded-2xl sm:px-10 border border-[#6E88B0]/10">
          <form className="space-y-6" onSubmit={isRegisterMode ? handleRegister : handleLogin}>
            {isRegisterMode && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Họ và tên
                </label>
                <div className="mt-1">
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="focus:ring-[#6E88B0] focus:border-[#6E88B0] block w-full sm:text-sm border-gray-300 rounded-xl py-2 px-3 border"
                    placeholder="Nguyễn Văn A"
                  />
                </div>
              </div>
            )}
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="focus:ring-[#6E88B0] focus:border-[#6E88B0] block w-full pl-10 sm:text-sm border-gray-300 rounded-xl py-2 border"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Mật khẩu
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="focus:ring-[#6E88B0] focus:border-[#6E88B0] block w-full pl-10 sm:text-sm border-gray-300 rounded-xl py-2 border"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#6E88B0] disabled:opacity-50 transition-all"
                style={{ background: 'linear-gradient(135deg, #a8c9e8 0%, #c9a9d9 45%, #f2c5c5 75%, #a8d4e8 100%)' }}
              >
                {isLoading ? 'Đang xử lý...' : (isRegisterMode ? 'Đăng ký' : 'Đăng nhập')}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <button
                  type="button"
                  onClick={() => setIsRegisterMode(!isRegisterMode)}
                  className="px-2 bg-white text-[#6E88B0] hover:text-[#5a7a9e] font-medium"
                >
                  {isRegisterMode ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}