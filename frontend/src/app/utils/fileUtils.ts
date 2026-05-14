/**
 * Format file size từ bytes sang KB, MB, GB
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Format date sang dạng dễ đọc (tiếng Việt)
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  // Vừa xong
  if (diffInSeconds < 60) {
    return 'Vừa xong';
  }
  
  // X phút trước
  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} phút trước`;
  }
  
  // X giờ trước
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} giờ trước`;
  }
  
  // X ngày trước
  if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} ngày trước`;
  }
  
  // Hiển thị ngày cụ thể
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

/**
 * Lấy icon và màu cho từng loại file
 */
export const getFileIconAndColor = (
  mimeType?: string,
  type?: 'file' | 'folder'
): { icon: string; color: string } => {
  // Folder
  if (type === 'folder') {
    return { icon: 'folder', color: 'text-blue-500' };
  }
  
  if (!mimeType) {
    return { icon: 'file', color: 'text-gray-500' };
  }
  
  // Images
  if (mimeType.startsWith('image/')) {
    return { icon: 'image', color: 'text-green-500' };
  }
  
  // Videos
  if (mimeType.startsWith('video/')) {
    return { icon: 'video', color: 'text-purple-500' };
  }
  
  // Audio
  if (mimeType.startsWith('audio/')) {
    return { icon: 'music', color: 'text-pink-500' };
  }
  
  // PDFs
  if (mimeType === 'application/pdf') {
    return { icon: 'file-text', color: 'text-red-500' };
  }
  
  // Documents (Word, Excel, PowerPoint)
  if (
    mimeType.includes('word') ||
    mimeType.includes('document') ||
    mimeType.includes('msword')
  ) {
    return { icon: 'file-text', color: 'text-blue-600' };
  }
  
  if (
    mimeType.includes('sheet') ||
    mimeType.includes('excel') ||
    mimeType.includes('ms-excel')
  ) {
    return { icon: 'file-spreadsheet', color: 'text-green-600' };
  }
  
  if (
    mimeType.includes('presentation') ||
    mimeType.includes('powerpoint') ||
    mimeType.includes('ms-powerpoint')
  ) {
    return { icon: 'presentation', color: 'text-orange-600' };
  }
  
  // Archives
  if (
    mimeType.includes('zip') ||
    mimeType.includes('rar') ||
    mimeType.includes('7z') ||
    mimeType.includes('tar')
  ) {
    return { icon: 'archive', color: 'text-yellow-600' };
  }
  
  // Code files
  if (
    mimeType.includes('javascript') ||
    mimeType.includes('typescript') ||
    mimeType.includes('json') ||
    mimeType.includes('html') ||
    mimeType.includes('css')
  ) {
    return { icon: 'code', color: 'text-indigo-500' };
  }
  
  // Default
  return { icon: 'file', color: 'text-gray-500' };
};

/**
 * Kiểm tra file có thể preview được không
 */
export const canPreview = (mimeType?: string, fileName?: string): boolean => {
  if (!mimeType) return false;
  
  // Media files
  if (mimeType.startsWith('image/') || mimeType.startsWith('video/') || mimeType.startsWith('audio/')) {
    return true;
  }
  
  // Documents
  if (mimeType === 'application/pdf' || 
      mimeType.includes('word') || 
      mimeType.includes('excel') || 
      mimeType.includes('spreadsheet') ||
      mimeType.includes('powerpoint') ||
      mimeType.includes('presentation')) {
    return true;
  }

  // Check by extension
  if (fileName) {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'pdf',
         'mp3', 'wav', 'flac', 'ogg', 'm4a', 'aac',
         'mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext || '')) {
      return true;
    }
  }

  return false;
};

/**
 * Validate file trước khi upload
 */
export const validateFile = (
  file: File,
  maxSizeInMB: number = 100
): { valid: boolean; error?: string } => {
  // Kiểm tra kích thước
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  if (file.size > maxSizeInBytes) {
    return {
      valid: false,
      error: `File "${file.name}" vượt quá ${maxSizeInMB}MB`,
    };
  }
  
  // Kiểm tra tên file
  if (file.name.length > 255) {
    return {
      valid: false,
      error: `Tên file "${file.name}" quá dài (tối đa 255 ký tự)`,
    };
  }
  
  return { valid: true };
};

/**
 * Tạo breadcrumb từ path
 */
export const parseBreadcrumb = (
  path: string
): Array<{ name: string; path: string }> => {
  if (!path || path === '/') {
    return [{ name: 'Drive của tôi', path: '/' }];
  }
  
  const parts = path.split('/').filter(Boolean);
  const breadcrumbs = [{ name: 'Drive của tôi', path: '/' }];
  
  let currentPath = '';
  parts.forEach((part) => {
    currentPath += '/' + part;
    breadcrumbs.push({ name: part, path: currentPath });
  });
  
  return breadcrumbs;
};

/**
 * Copy text to clipboard
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy:', error);
    return false;
  }
};

/**
 * Download file từ URL
 */
export const downloadFileFromUrl = (url: string, fileName: string): void => {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
