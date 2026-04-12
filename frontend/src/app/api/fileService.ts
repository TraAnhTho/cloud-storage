import { mockFiles, mockTrashFiles, mockDelay } from '../utils/mockData';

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
  shareUrl: string;
  expiresAt?: string;
}

// In-memory mock store
let _files = [...mockFiles];
let _trashFiles = [...mockTrashFiles];

// ==================== FILE & FOLDER CRUD ====================

export const getFiles = async (parentId?: string): Promise<FileItem[]> => {
  await mockDelay(300);
  return _files.filter(f => f.parentId === (parentId || null) && !f.isTrashed);
};

export const getFileById = async (fileId: string): Promise<FileItem> => {
  await mockDelay(200);
  const file = _files.find(f => f.id === fileId);
  if (!file) throw new Error('File not found');
  return file;
};

export const createFolder = async (name: string, parentId?: string): Promise<FileItem> => {
  await mockDelay(300);
  const folder: FileItem = {
    id: 'folder-' + Date.now(),
    name,
    type: 'folder',
    size: 0,
    parentId: parentId || null,
    path: '/' + name,
    isShared: false,
    isFavorite: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  _files.unshift(folder);
  return folder;
};

export const renameFile = async (fileId: string, newName: string): Promise<FileItem> => {
  await mockDelay(300);
  const index = _files.findIndex(f => f.id === fileId);
  if (index === -1) throw new Error('File not found');
  _files[index] = { ..._files[index], name: newName, updatedAt: new Date().toISOString() };
  return _files[index];
};

export const moveFile = async (fileId: string, newParentId: string): Promise<FileItem> => {
  await mockDelay(300);
  const index = _files.findIndex(f => f.id === fileId);
  if (index === -1) throw new Error('File not found');
  _files[index] = { ..._files[index], parentId: newParentId, updatedAt: new Date().toISOString() };
  return _files[index];
};

export const deleteFile = async (fileId: string): Promise<void> => {
  await mockDelay(300);
  const index = _files.findIndex(f => f.id === fileId);
  if (index !== -1) {
    const file = _files[index];
    _trashFiles.unshift({ ...file, isTrashed: true, deletedAt: new Date().toISOString() });
    _files.splice(index, 1);
  }
};

// ==================== UPLOAD ====================

export const uploadFiles = async (
  files: File[],
  parentId?: string,
  onProgress?: (progress: number, fileIndex: number) => void
): Promise<UploadResponse[]> => {
  const results: UploadResponse[] = [];
  for (let i = 0; i < files.length; i++) {
    for (let p = 0; p <= 100; p += 20) {
      await mockDelay(80);
      onProgress?.(p, i);
    }
    const file = files[i];
    const newFile: FileItem = {
      id: 'file-' + Date.now() + '-' + i,
      name: file.name,
      type: 'file',
      size: file.size,
      mimeType: file.type,
      parentId: parentId || null,
      path: '/' + file.name,
      isShared: false,
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    _files.unshift(newFile);
    results.push({ success: true, file: newFile });
  }
  return results;
};

// ==================== DOWNLOAD ====================

export const downloadFile = async (fileId: string, fileName: string): Promise<void> => {
  await mockDelay(500);
  // Mock download - just show a toast in the UI
};

export const downloadFolder = async (folderId: string, folderName: string): Promise<void> => {
  await mockDelay(500);
};

// ==================== PREVIEW ====================

export const getPreviewUrl = (fileId: string): string => {
  const file = _files.find(f => f.id === fileId);
  return file?.previewUrl || file?.thumbnailUrl || '';
};

// ==================== SHARE ====================

export const createShareLink = async (
  fileId: string,
  password?: string,
  expiresInHours?: number
): Promise<ShareLinkResponse> => {
  await mockDelay(400);
  const token = Math.random().toString(36).substring(2, 10);
  return {
    shareUrl: `https://clouddrive.com/share/${token}`,
    expiresAt: expiresInHours
      ? new Date(Date.now() + expiresInHours * 3600000).toISOString()
      : undefined,
  };
};

export const accessSharedFile = async (
  shareToken: string,
  password?: string
): Promise<FileItem> => {
  await mockDelay(300);
  return _files[0];
};

// ==================== TRASH ====================

export const getTrashFiles = async (): Promise<FileItem[]> => {
  await mockDelay(300);
  return _trashFiles;
};

export const restoreFile = async (fileId: string): Promise<FileItem> => {
  await mockDelay(300);
  const index = _trashFiles.findIndex(f => f.id === fileId);
  if (index === -1) throw new Error('File not found in trash');
  const file = { ..._trashFiles[index], isTrashed: false, deletedAt: undefined };
  _trashFiles.splice(index, 1);
  _files.unshift(file);
  return file;
};

export const permanentDeleteFile = async (fileId: string): Promise<void> => {
  await mockDelay(300);
  _trashFiles = _trashFiles.filter(f => f.id !== fileId);
};

export const emptyTrash = async (): Promise<void> => {
  await mockDelay(300);
  _trashFiles = [];
};

// ==================== SEARCH ====================

export const searchFiles = async (query: string): Promise<FileItem[]> => {
  await mockDelay(300);
  const q = query.toLowerCase();
  return _files.filter(f => f.name.toLowerCase().includes(q) && !f.isTrashed);
};
