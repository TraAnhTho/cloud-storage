/**
 * Type definitions cho toàn bộ ứng dụng CloudDrive
 */

// ==================== USER & AUTH ====================

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt?: string;
  storageUsed?: number;    // bytes
  storageLimit?: number;   // bytes
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

// ==================== FILE & FOLDER ====================

export type FileType = 'file' | 'folder';

export type ViewMode = 'grid' | 'list';

export type SortBy = 'name' | 'date' | 'size' | 'type';

export type SortOrder = 'asc' | 'desc';

export interface FileItem {
  id: string;
  name: string;
  type: FileType;
  size: number;              // in bytes
  mimeType?: string;
  parentId: string | null;
  path: string;              // '/folder1/subfolder2'
  isShared: boolean;
  isFavorite: boolean;
  isStarred?: boolean;
  isTrashed?: boolean;
  createdAt: string;         // ISO date string
  updatedAt: string;
  deletedAt?: string;        // for trash
  thumbnailUrl?: string;
  previewUrl?: string;
  ownerId?: string;
  owner?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface FolderBreadcrumb {
  id: string;
  name: string;
  path: string;
}

// ==================== UPLOAD ====================

export interface UploadProgress {
  fileName: string;
  progress: number;          // 0-100
  size: number;
  uploadedSize: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
}

export interface UploadResponse {
  success: boolean;
  file?: FileItem;
  message?: string;
  error?: string;
}

// ==================== SHARE ====================

export interface ShareLink {
  id: string;
  fileId: string;
  shareUrl: string;
  shareToken: string;
  password?: string;
  hasPassword: boolean;
  expiresAt?: string;
  createdAt: string;
  views?: number;
  maxViews?: number;
}

export interface CreateShareLinkRequest {
  fileId: string;
  password?: string;
  expiresInHours?: number;
  maxViews?: number;
}

export interface AccessSharedFileRequest {
  shareToken: string;
  password?: string;
}

// ==================== REDUX STATE ====================

export interface FileState {
  files: FileItem[];
  currentFolder: FileItem | null;
  breadcrumbs: FolderBreadcrumb[];
  selectedFiles: string[];         // Array of file IDs
  uploadProgress: Record<string, UploadProgress>;
  isLoading: boolean;
  error: string | null;
  viewMode: ViewMode;
  sortBy: SortBy;
  sortOrder: SortOrder;
  searchQuery: string;
}

export interface RootState {
  auth: AuthState;
  files: FileState;
}

// ==================== API RESPONSES ====================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;  // Validation errors
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ==================== CONTEXT MENU ====================

export type ContextMenuAction = 
  | 'open'
  | 'download'
  | 'rename'
  | 'move'
  | 'copy'
  | 'delete'
  | 'share'
  | 'favorite'
  | 'details'
  | 'restore'     // for trash
  | 'delete-permanent';  // for trash

export interface ContextMenuItem {
  action: ContextMenuAction;
  label: string;
  icon: string;           // Lucide icon name
  color?: string;
  divider?: boolean;      // Add divider after this item
  disabled?: boolean;
}

// ==================== MODALS ====================

export type ModalType = 
  | 'create-folder'
  | 'rename'
  | 'delete'
  | 'share'
  | 'move'
  | 'upload'
  | 'preview'
  | 'details';

export interface ModalState {
  type: ModalType | null;
  isOpen: boolean;
  data?: any;             // Data for the modal
}

// ==================== NOTIFICATIONS ====================

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;      // ms
}

// ==================== STORAGE ====================

export interface StorageInfo {
  used: number;           // bytes
  limit: number;          // bytes
  percentage: number;     // 0-100
  usedFormatted: string;  // "1.5 GB"
  limitFormatted: string; // "15 GB"
}

// ==================== FORM INPUTS ====================

export interface CreateFolderInput {
  name: string;
  parentId?: string;
}

export interface RenameFileInput {
  fileId: string;
  newName: string;
}

export interface MoveFileInput {
  fileId: string;
  newParentId: string;
}

export interface UploadFileInput {
  files: File[];
  parentId?: string;
}

// ==================== TRASH ====================

export interface TrashItem extends FileItem {
  deletedAt: string;
  daysUntilPermanentDelete: number;
}

// ==================== SEARCH ====================

export interface SearchFilters {
  type?: FileType;
  mimeType?: string;
  minSize?: number;
  maxSize?: number;
  dateFrom?: string;
  dateTo?: string;
  isShared?: boolean;
  isFavorite?: boolean;
}

export interface SearchResult {
  files: FileItem[];
  total: number;
  query: string;
  filters?: SearchFilters;
}

// ==================== SETTINGS ====================

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  language: 'vi' | 'en';
  defaultViewMode: ViewMode;
  defaultSortBy: SortBy;
  enableNotifications: boolean;
  enableAutoSave: boolean;
}

// ==================== ACTIVITY LOG ====================

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;           // 'upload', 'delete', 'share', etc.
  fileId?: string;
  fileName?: string;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

// ==================== VALIDATION ====================

export interface ValidationResult {
  valid: boolean;
  error?: string;
  errors?: Record<string, string>;
}

// ==================== UTILITIES ====================

export type Nullable<T> = T | null;

export type Optional<T> = T | undefined;

export type AsyncData<T> = {
  data: T | null;
  isLoading: boolean;
  error: string | null;
};
