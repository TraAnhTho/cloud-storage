/**
 * File chứa các hằng số và cấu hình cho ứng dụng
 */

// ==================== API CONFIGURATION ====================
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'https://api.example.com/v1',
  TIMEOUT: 30000, // 30s
  MAX_UPLOAD_SIZE_MB: 100,
  MAX_FILES_PER_UPLOAD: 10,
};

// ==================== FILE TYPES ====================
export const MIME_TYPES = {
  IMAGE: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
  VIDEO: ['video/mp4', 'video/webm', 'video/ogg'],
  AUDIO: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
  DOCUMENT: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ],
  ARCHIVE: [
    'application/zip',
    'application/x-rar-compressed',
    'application/x-7z-compressed',
    'application/x-tar',
  ],
};

// ==================== UI CONSTANTS ====================
export const VIEW_MODES = {
  GRID: 'grid' as const,
  LIST: 'list' as const,
};

export const SORT_OPTIONS = {
  NAME: 'name' as const,
  DATE: 'date' as const,
  SIZE: 'size' as const,
};

// ==================== ROUTES ====================
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/',
  FOLDER: '/folder/:folderId',
  SHARED: '/shared',
  TRASH: '/trash',
  SETTINGS: '/settings',
};

// ==================== LOCAL STORAGE KEYS ====================
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_INFO: 'user_info',
  VIEW_MODE: 'viewMode',
  THEME: 'theme',
};

// ==================== ERROR MESSAGES ====================
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Lỗi kết nối mạng. Vui lòng thử lại.',
  UNAUTHORIZED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  FILE_TOO_LARGE: 'File quá lớn. Kích thước tối đa là',
  UPLOAD_FAILED: 'Upload thất bại. Vui lòng thử lại.',
  DELETE_FAILED: 'Xóa thất bại. Vui lòng thử lại.',
  RENAME_FAILED: 'Đổi tên thất bại. Vui lòng thử lại.',
  INVALID_FILE_NAME: 'Tên file không hợp lệ.',
};

// ==================== SUCCESS MESSAGES ====================
export const SUCCESS_MESSAGES = {
  UPLOAD_SUCCESS: 'Upload thành công!',
  DELETE_SUCCESS: 'Đã chuyển vào thùng rác',
  RENAME_SUCCESS: 'Đổi tên thành công',
  RESTORE_SUCCESS: 'Khôi phục thành công',
  SHARE_CREATED: 'Đã tạo link chia sẻ',
  COPIED_TO_CLIPBOARD: 'Đã sao chép vào clipboard',
};

// ==================== DEBOUNCE TIME ====================
export const DEBOUNCE_TIME = {
  SEARCH: 500,
  AUTO_SAVE: 1000,
};
