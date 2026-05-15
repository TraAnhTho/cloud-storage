import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import * as fileService from '../api/fileService';
import { FileItem } from '../api/fileService';

// ==================== TYPES ====================
interface FileState {
  files: FileItem[];
  currentFolder: FileItem | null;
  selectedFiles: string[]; // Array of file IDs
  uploadProgress: Record<string, number>; // { fileName: progress% }
  isLoading: boolean;
  error: string | null;
  viewMode: 'grid' | 'list'; // Chế độ xem
  sortBy: 'name' | 'date' | 'size';
  sortOrder: 'asc' | 'desc';
}

const initialState: FileState = {
  files: [],
  currentFolder: null,
  selectedFiles: [],
  uploadProgress: {},
  isLoading: false,
  error: null,
  viewMode: localStorage.getItem('viewMode') as 'grid' | 'list' || 'grid',
  sortBy: 'name',
  sortOrder: 'asc',
};

// ==================== ASYNC THUNKS ====================

/**
 * Lấy danh sách file trong folder hiện tại
 */
export const fetchFiles = createAsyncThunk(
  'files/fetchFiles',
  async (parentId?: string) => {
    const files = await fileService.getFiles(parentId);
    return files;
  }
);

/**
 * Tạo folder mới
 */
export const createFolder = createAsyncThunk(
  'files/createFolder',
  async ({ name, parentId }: { name: string; parentId?: string }) => {
    const folder = await fileService.createFolder(name, parentId);
    return folder;
  }
);

/**
 * Đổi tên file/folder
 */
export const renameFile = createAsyncThunk(
  'files/renameFile',
  async ({ fileId, newName }: { fileId: string; newName: string }) => {
    const file = await fileService.renameFile(fileId, newName);
    return file;
  }
);

/**
 * Xóa file/folder (chuyển vào thùng rác)
 */
export const deleteFile = createAsyncThunk(
  'files/deleteFile',
  async (fileId: string) => {
    await fileService.deleteFile(fileId);
    return fileId;
  }
);

/**
 * Upload files
 */
export const uploadFiles = createAsyncThunk(
  'files/uploadFiles',
  async (
    { files, parentId, onProgress }: { 
      files: File[]; 
      parentId?: string; 
      onProgress?: (progress: number) => void 
    },
    { dispatch }
  ) => {
    const uploadedFiles = await fileService.uploadFiles(
      files,
      parentId,
      (progress, fileIndex) => {
        // Cập nhật progress vào Redux
        dispatch(setUploadProgress({ fileName: files[fileIndex]?.name || 'uploading', progress }));
        onProgress?.(progress);
      }
    );
    return uploadedFiles;
  }
);

/**
 * Gắn/Bỏ gắn sao
 */
export const toggleStarred = createAsyncThunk(
  'files/toggleStarred',
  async (fileId: string) => {
    const file = await fileService.toggleStarred(fileId);
    return file;
  }
);

/**
 * Thêm/Bỏ yêu thích
 */
export const toggleFavorite = createAsyncThunk(
  'files/toggleFavorite',
  async (fileId: string) => {
    const file = await fileService.toggleFavorite(fileId);
    return file;
  }
);

/**
 * Lấy danh sách file gắn sao
 */
export const fetchStarredFiles = createAsyncThunk(
  'files/fetchStarredFiles',
  async () => {
    const files = await fileService.getStarredFiles();
    return files;
  }
);

/**
 * Lấy danh sách file yêu thích
 */
export const fetchFavoriteFiles = createAsyncThunk(
  'files/fetchFavoriteFiles',
  async () => {
    const files = await fileService.getFavoriteFiles();
    return files;
  }
);

/**
 * Cập nhật nội dung tệp tin
 */
export const saveFileContent = createAsyncThunk(
  'files/saveFileContent',
  async ({ fileId, content }: { fileId: string; content: string }) => {
    const file = await fileService.updateFileContent(fileId, content);
    return file;
  }
);

// ==================== SLICE ====================
const fileSlice = createSlice({
  name: 'files',
  initialState,
  reducers: {
    // Chọn/Bỏ chọn file
    toggleSelectFile: (state, action: PayloadAction<string>) => {
      const fileId = action.payload;
      if (state.selectedFiles.includes(fileId)) {
        state.selectedFiles = state.selectedFiles.filter(id => id !== fileId);
      } else {
        state.selectedFiles.push(fileId);
      }
    },
    
    // Chọn tất cả files
    selectAllFiles: (state) => {
      state.selectedFiles = state.files.map(f => f.id);
    },
    
    // Bỏ chọn tất cả
    clearSelection: (state) => {
      state.selectedFiles = [];
    },
    
    // Thay đổi chế độ xem (grid/list)
    setViewMode: (state, action: PayloadAction<'grid' | 'list'>) => {
      state.viewMode = action.payload;
      localStorage.setItem('viewMode', action.payload);
    },
    
    // Thay đổi sắp xếp
    setSortBy: (state, action: PayloadAction<'name' | 'date' | 'size'>) => {
      state.sortBy = action.payload;
    },
    
    toggleSortOrder: (state) => {
      state.sortOrder = state.sortOrder === 'asc' ? 'desc' : 'asc';
    },
    
    // Cập nhật tiến trình upload
    setUploadProgress: (state, action: PayloadAction<{ fileName: string; progress: number }>) => {
      if (action.payload.progress >= 100) {
        // Xóa ngay khi hoàn thành (không dùng setTimeout vì Immer draft sẽ bị revoke)
        delete state.uploadProgress[action.payload.fileName];
      } else {
        state.uploadProgress[action.payload.fileName] = action.payload.progress;
      }
    },
    
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Files
    builder.addCase(fetchFiles.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchFiles.fulfilled, (state, action) => {
      state.isLoading = false;
      state.files = action.payload;
    });
    builder.addCase(fetchFiles.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message || 'Không thể tải danh sách file';
    });
    
    // Create Folder
    builder.addCase(createFolder.fulfilled, (state, action) => {
      state.files.unshift(action.payload); // Thêm folder mới vào đầu danh sách
    });
    
    // Rename File
    builder.addCase(renameFile.fulfilled, (state, action) => {
      const index = state.files.findIndex(f => f.id === action.payload.id);
      if (index !== -1) {
        state.files[index] = action.payload;
      }
    });
    
    // Delete File
    builder.addCase(deleteFile.fulfilled, (state, action) => {
      state.files = state.files.filter(f => f.id !== action.payload);
      state.selectedFiles = state.selectedFiles.filter(id => id !== action.payload);
    });
    
    // Upload Files
    builder.addCase(uploadFiles.fulfilled, (state, action) => {
      action.payload.forEach(response => {
        if (response.success && response.file) {
          state.files.unshift(response.file);
        }
      });
    });

    // Starred & Favorite
    builder.addCase(toggleStarred.fulfilled, (state, action) => {
      const index = state.files.findIndex(f => f.id === action.payload.id);
      if (index !== -1) {
        state.files[index] = action.payload;
      }
    });

    builder.addCase(toggleFavorite.fulfilled, (state, action) => {
      const index = state.files.findIndex(f => f.id === action.payload.id);
      if (index !== -1) {
        state.files[index] = action.payload;
      }
    });

    builder.addCase(fetchStarredFiles.fulfilled, (state, action) => {
      state.isLoading = false;
      state.files = action.payload;
    });

    builder.addCase(fetchFavoriteFiles.fulfilled, (state, action) => {
      state.isLoading = false;
      state.files = action.payload;
    });

    builder.addCase(saveFileContent.fulfilled, (state, action) => {
      const index = state.files.findIndex(f => f.id === action.payload.id);
      if (index !== -1) {
        state.files[index] = action.payload;
      }
    });
  },
});

export const {
  toggleSelectFile,
  selectAllFiles,
  clearSelection,
  setViewMode,
  setSortBy,
  toggleSortOrder,
  setUploadProgress,
  clearError,
} = fileSlice.actions;

export default fileSlice.reducer;
