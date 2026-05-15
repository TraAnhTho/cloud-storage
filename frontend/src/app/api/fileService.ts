import axiosClient from './axiosClient';

// ==================== TYPES ====================
export interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  size: number;
  mimeType?: string;
  parentId: string | null;
  path: string;
  isShared: boolean;
  isFavorite: boolean;
  isStarred: boolean;
  isTrashed?: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
  thumbnailUrl?: string;
  previewUrl?: string;
}

export interface UploadResponse {
  success: boolean;
  file: FileItem;
  message?: string;
}

export interface ShareLinkResponse {
  token: string;
}

// ==================== FILE & FOLDER CRUD ====================

export const getFiles = async (parentId?: string): Promise<FileItem[]> => {
  const url = parentId ? `/files?parentId=${parentId}` : '/files';
  const response: any = await axiosClient.get(url);
  if (!response.success) throw new Error(response.error || 'Failed to fetch files');
  return response.data;
};

export const getFileById = async (fileId: string): Promise<FileItem> => {
  const response: any = await axiosClient.get(`/files/${fileId}`);
  return response.data;
};

export const createFolder = async (name: string, parentId?: string): Promise<FileItem> => {
  const response: any = await axiosClient.post('/folders', { name, parentId });
  if (!response.success) throw new Error(response.error || 'Failed to create folder');
  return response.data;
};

export const renameFile = async (fileId: string, newName: string): Promise<FileItem> => {
  const response: any = await axiosClient.patch(`/files/${fileId}`, { name: newName });
  if (!response.success) throw new Error(response.error || 'Failed to rename');
  return response.data;
};

export const moveFile = async (fileId: string, newParentId: string): Promise<FileItem> => {
  const response: any = await axiosClient.patch(`/files/${fileId}/move`, { parentId: newParentId });
  if (!response.success) throw new Error(response.error || 'Failed to move');
  return response.data;
};

export const deleteFile = async (fileId: string): Promise<void> => {
  const response: any = await axiosClient.delete(`/files/${fileId}`);
  if (!response.success) throw new Error(response.error || 'Failed to delete');
};

export const updateFileContent = async (fileId: string, content: string): Promise<FileItem> => {
  const response: any = await axiosClient.put(`/files/${fileId}/content`, { content });
  if (!response.success) throw new Error(response.error || 'Failed to save content');
  return response.data;
};

// ==================== UPLOAD ====================

export const uploadFiles = async (
  files: File[],
  parentId?: string,
  onProgress?: (progress: number, fileIndex: number) => void
): Promise<UploadResponse[]> => {
  
  const formData = new FormData();
  files.forEach(f => formData.append('files', f));
  if (parentId) {
    formData.append('parentId', parentId);
  }
  
  const response: any = await axiosClient.post('/files/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress?.(percentCompleted, 0); 
      }
    }
  });
  
  if (!response.success) throw new Error(response.error || 'Upload failed');
  return response.data; 
};

// ==================== DOWNLOAD ====================

export const downloadFile = (fileId: string, fileName: string): void => {
  const token = localStorage.getItem('access_token');
  const baseUrl = import.meta.env.VITE_API_URL || `${window.location.origin}/api/v1`;
  const url = `${baseUrl}/files/${fileId}/content?token=${token}`;
  
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const downloadFolder = async (folderId: string, folderName: string): Promise<void> => {
  // Not implemented in backend yet
};

// ==================== PREVIEW ====================

export const getPreviewUrl = (fileId: string): string => {
  const token = localStorage.getItem('access_token');
  return `/api/v1/files/${fileId}/content?token=${token}`;
};

// ==================== SHARE ====================

export const createShareLink = async (
  fileId: string,
  password?: string,
  expiresInHours?: number
): Promise<string> => {
  const response: any = await axiosClient.post(`/files/${fileId}/share`, { password, expiresInHours });
  if (!response.success) throw new Error(response.error || 'Failed to create share link');
  return response.data.token;
};

export const accessSharedFile = async (
  token: string,
  password?: string
): Promise<FileItem> => {
  const response: any = await axiosClient.post(`/share/access`, { token, password });
  return response.data;
};

// ==================== TRASH ====================

export const getTrashFiles = async (): Promise<FileItem[]> => {
  const response: any = await axiosClient.get('/trash');
  return response.data;
};

export const restoreFile = async (fileId: string): Promise<FileItem> => {
  const response: any = await axiosClient.post(`/trash/${fileId}/restore`);
  if (!response.success) throw new Error(response.error || 'Restore failed');
  return response.data; // Note: We need the backend to return the file data after restore
};

export const permanentDeleteFile = async (fileId: string): Promise<void> => {
  await axiosClient.delete(`/trash/${fileId}`);
};

export const emptyTrash = async (): Promise<void> => {
  await axiosClient.delete('/trash/empty');
};

// ==================== SEARCH ====================

export const searchFiles = async (query: string): Promise<FileItem[]> => {
  const response: any = await axiosClient.get(`/files/search?q=${encodeURIComponent(query)}`);
  return response.data;
};

// ==================== STARRED & FAVORITES ====================

export const toggleStarred = async (fileId: string): Promise<FileItem> => {
  const response: any = await axiosClient.post(`/files/${fileId}/star`);
  if (!response.success) throw new Error(response.error || 'Failed to toggle star');
  return response.data;
};

export const toggleFavorite = async (fileId: string): Promise<FileItem> => {
  const response: any = await axiosClient.post(`/files/${fileId}/favorite`);
  if (!response.success) throw new Error(response.error || 'Failed to toggle favorite');
  return response.data;
};

export const getStarredFiles = async (): Promise<FileItem[]> => {
  const response: any = await axiosClient.get('/files/starred');
  if (!response.success) throw new Error(response.error || 'Failed to fetch starred files');
  return response.data;
};

export const getFavoriteFiles = async (): Promise<FileItem[]> => {
  const response: any = await axiosClient.get('/files/favorites');
  if (!response.success) throw new Error(response.error || 'Failed to fetch favorite files');
  return response.data;
};
