/**
 * Mock data để test UI khi chưa kết nối backend
 */

import { FileItem } from '../types';

export const mockUser = {
  id: 'user-123',
  email: 'nguyen.van.a@example.com',
  name: 'Nguyễn Văn A',
  avatar: undefined,
  storageUsed: 1610612736, // 1.5 GB in bytes
  storageLimit: 16106127360, // 15 GB in bytes
};

export const mockFiles: FileItem[] = [
  {
    id: 'folder-1',
    name: 'Tài liệu dự án',
    type: 'folder',
    size: 0,
    parentId: null,
    path: '/Tài liệu dự án',
    isShared: false,
    isFavorite: true,
    createdAt: '2024-03-15T10:30:00Z',
    updatedAt: '2024-03-20T14:20:00Z',
  },
  {
    id: 'folder-2',
    name: 'Hình ảnh',
    type: 'folder',
    size: 0,
    parentId: null,
    path: '/Hình ảnh',
    isShared: true,
    isFavorite: false,
    createdAt: '2024-03-10T08:00:00Z',
    updatedAt: '2024-03-18T16:45:00Z',
  },
  {
    id: 'file-1',
    name: 'Báo cáo tháng 3.pdf',
    type: 'file',
    size: 2458624, // ~2.3 MB
    mimeType: 'application/pdf',
    parentId: null,
    path: '/Báo cáo tháng 3.pdf',
    isShared: false,
    isFavorite: true,
    createdAt: '2024-03-20T09:15:00Z',
    updatedAt: '2024-03-20T09:15:00Z',
    thumbnailUrl: undefined,
    previewUrl: undefined,
  },
  {
    id: 'file-2',
    name: 'Presentation.pptx',
    type: 'file',
    size: 5242880, // 5 MB
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    parentId: null,
    path: '/Presentation.pptx',
    isShared: true,
    isFavorite: false,
    createdAt: '2024-03-18T14:30:00Z',
    updatedAt: '2024-03-19T10:20:00Z',
  },
  {
    id: 'file-3',
    name: 'Avatar.jpg',
    type: 'file',
    size: 524288, // 512 KB
    mimeType: 'image/jpeg',
    parentId: null,
    path: '/Avatar.jpg',
    isShared: false,
    isFavorite: false,
    createdAt: '2024-03-15T16:00:00Z',
    updatedAt: '2024-03-15T16:00:00Z',
    thumbnailUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
    previewUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=1200',
  },
  {
    id: 'file-4',
    name: 'Demo Video.mp4',
    type: 'file',
    size: 15728640, // 15 MB
    mimeType: 'video/mp4',
    parentId: null,
    path: '/Demo Video.mp4',
    isShared: false,
    isFavorite: true,
    createdAt: '2024-03-12T11:00:00Z',
    updatedAt: '2024-03-12T11:00:00Z',
  },
  {
    id: 'file-5',
    name: 'Source Code.zip',
    type: 'file',
    size: 10485760, // 10 MB
    mimeType: 'application/zip',
    parentId: null,
    path: '/Source Code.zip',
    isShared: false,
    isFavorite: false,
    createdAt: '2024-03-10T13:45:00Z',
    updatedAt: '2024-03-10T13:45:00Z',
  },
  {
    id: 'file-6',
    name: 'Database.xlsx',
    type: 'file',
    size: 1048576, // 1 MB
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    parentId: null,
    path: '/Database.xlsx',
    isShared: true,
    isFavorite: false,
    createdAt: '2024-03-08T09:30:00Z',
    updatedAt: '2024-03-16T15:10:00Z',
  },
  {
    id: 'file-7',
    name: 'Meeting Notes.docx',
    type: 'file',
    size: 327680, // 320 KB
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    parentId: null,
    path: '/Meeting Notes.docx',
    isShared: false,
    isFavorite: false,
    createdAt: '2024-03-05T10:00:00Z',
    updatedAt: '2024-03-14T11:30:00Z',
  },
  {
    id: 'file-8',
    name: 'Landscape Photo.png',
    type: 'file',
    size: 2097152, // 2 MB
    mimeType: 'image/png',
    parentId: null,
    path: '/Landscape Photo.png',
    isShared: false,
    isFavorite: false,
    createdAt: '2024-03-01T08:00:00Z',
    updatedAt: '2024-03-01T08:00:00Z',
    thumbnailUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
    previewUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200',
  },
];

export const mockTrashFiles: FileItem[] = [
  {
    id: 'trash-1',
    name: 'Old Report.pdf',
    type: 'file',
    size: 1048576,
    mimeType: 'application/pdf',
    parentId: null,
    path: '/Old Report.pdf',
    isShared: false,
    isFavorite: false,
    isTrashed: true,
    createdAt: '2024-02-15T10:00:00Z',
    updatedAt: '2024-02-15T10:00:00Z',
    deletedAt: '2024-03-10T14:30:00Z',
  },
  {
    id: 'trash-2',
    name: 'Backup',
    type: 'folder',
    size: 0,
    parentId: null,
    path: '/Backup',
    isShared: false,
    isFavorite: false,
    isTrashed: true,
    createdAt: '2024-01-20T09:00:00Z',
    updatedAt: '2024-02-28T11:00:00Z',
    deletedAt: '2024-03-05T16:20:00Z',
  },
];

export const mockShareLink = {
  id: 'share-1',
  fileId: 'file-1',
  shareUrl: 'https://clouddrive.com/share/abc123xyz',
  shareToken: 'abc123xyz',
  password: undefined,
  hasPassword: false,
  expiresAt: '2024-04-20T09:15:00Z',
  createdAt: '2024-03-20T09:15:00Z',
  views: 5,
  maxViews: undefined,
};

// Mock delay function để giả lập API call
export const mockDelay = (ms: number = 1000) => 
  new Promise(resolve => setTimeout(resolve, ms));

// Mock API responses
export const mockApiResponses = {
  login: async (email: string, password: string) => {
    await mockDelay(800);
    
    // Simulate validation
    if (email === 'demo@example.com' && password === 'demo123') {
      return {
        user: mockUser,
        accessToken: 'mock-jwt-token-' + Date.now(),
        refreshToken: 'mock-refresh-token-' + Date.now(),
      };
    }
    
    throw new Error('Email hoặc mật khẩu không đúng');
  },
  
  getFiles: async (parentId?: string) => {
    await mockDelay(500);
    return mockFiles.filter(f => f.parentId === (parentId || null));
  },
  
  uploadFile: async (file: File, onProgress?: (progress: number) => void) => {
    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      await mockDelay(100);
      onProgress?.(i);
    }
    
    return {
      success: true,
      file: {
        id: 'file-' + Date.now(),
        name: file.name,
        type: 'file' as const,
        size: file.size,
        mimeType: file.type,
        parentId: null,
        path: '/' + file.name,
        isShared: false,
        isFavorite: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    };
  },
};
