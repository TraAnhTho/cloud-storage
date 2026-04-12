import axios from 'axios';

// Lấy base URL từ biến môi trường hoặc cấu hình mặc định
const API_URL = import.meta.env.VITE_API_URL || 'https://api.example.com/v1';

const axiosClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  // timeout: 10000,
});

// Interceptor cho Request
axiosClient.interceptors.request.use(
  (config) => {
    // Lấy token từ localStorage (hoặc store)
    const token = localStorage.getItem('access_token');
    
    // Nếu có token, tự động gắn vào Header Authorization
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor cho Response
axiosClient.interceptors.response.use(
  (response) => {
    // Chỉ trả về data để tiện sử dụng
    if (response && response.data) {
      return response.data;
    }
    return response;
  },
  (error) => {
    // Xử lý lỗi khi Token hết hạn (401 Unauthorized)
    if (error.response && error.response.status === 401) {
      // Xóa token cũ
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_info');
      
      // Chuyển hướng về trang Login
      // Lưu ý: Không dùng React Router navigate ở đây được vì nằm ngoài Context
      // Dùng window.location.href hoặc custom Event
      if (window.location.pathname !== '/login') {
        window.location.href = '/login?session_expired=true';
      }
    }
    
    // Quản lý các mã lỗi khác (403, 500...)
    console.error('API Error:', error.response?.data?.message || error.message);
    
    return Promise.reject(error);
  }
);

export default axiosClient;
