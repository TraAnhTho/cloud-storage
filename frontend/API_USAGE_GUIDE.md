# 📘 Hướng dẫn sử dụng API Services

## 🔐 1. Authentication Service (`authService.ts`)

### Login
```typescript
import * as authService from '../api/authService';
import { loginSuccess } from '../store/authSlice';

const handleLogin = async () => {
  try {
    const response = await authService.login({
      email: 'user@example.com',
      password: 'password123'
    });
    
    // Response structure:
    // {
    //   user: { id, email, name, avatar },
    //   accessToken: 'jwt-token-here',
    //   refreshToken?: 'refresh-token'
    // }
    
    dispatch(loginSuccess({
      user: response.user,
      token: response.accessToken
    }));
    
    navigate('/');
  } catch (error) {
    console.error('Login failed:', error);
  }
};
```

### Register
```typescript
const handleRegister = async () => {
  try {
    const response = await authService.register({
      email: 'newuser@example.com',
      password: 'password123',
      name: 'Nguyễn Văn A'
    });
    
    dispatch(loginSuccess({
      user: response.user,
      token: response.accessToken
    }));
  } catch (error) {
    console.error('Register failed:', error);
  }
};
```

### Logout
```typescript
const handleLogout = async () => {
  await authService.logout(); // Tự động xóa token và localStorage
  dispatch(logout());
  navigate('/login');
};
```

---

## 📁 2. File Service (`fileService.ts`)

### Lấy danh sách file trong folder
```typescript
import * as fileService from '../api/fileService';

// Lấy file ở root folder
const files = await fileService.getFiles();

// Lấy file trong folder cụ thể
const files = await fileService.getFiles('folder-id-123');
```

### Tạo folder mới
```typescript
const newFolder = await fileService.createFolder('Tên Folder', parentId);
// parentId: optional, nếu không có sẽ tạo ở root
```

### Upload files với Progress
```typescript
import { uploadFiles } from '../store/fileSlice';

const handleUpload = (files: File[]) => {
  dispatch(uploadFiles({
    files: files,
    parentId: currentFolderId,
    onProgress: (progress) => {
      console.log(`Upload progress: ${progress}%`);
      // Progress sẽ tự động update vào Redux state
    }
  }));
};
```

### Đổi tên file/folder
```typescript
import { renameFile } from '../store/fileSlice';

dispatch(renameFile({
  fileId: 'file-id-123',
  newName: 'Tên mới.pdf'
}));
```

### Xóa file (chuyển vào thùng rác)
```typescript
import { deleteFile } from '../store/fileSlice';

dispatch(deleteFile('file-id-123'));
```

### Download file
```typescript
// Download sẽ tự động trigger browser download
await fileService.downloadFile('file-id-123', 'my-document.pdf');
```

### Download folder (dạng .zip)
```typescript
await fileService.downloadFolder('folder-id-123', 'My Folder');
// Sẽ tải về file "My Folder.zip"
```

### Preview file
```typescript
const previewUrl = fileService.getPreviewUrl('file-id-123');
// Dùng URL này trong <img> hoặc <video> hoặc <iframe>

// Example:
<img src={previewUrl} alt="Preview" />
```

### Tạo link chia sẻ
```typescript
const shareLink = await fileService.createShareLink(
  'file-id-123',
  'password123',  // optional
  24              // expires in 24 hours, optional
);

// Response: { shareUrl: 'https://...', expiresAt: '...' }
```

### Truy cập file được chia sẻ (không cần đăng nhập)
```typescript
const file = await fileService.accessSharedFile(
  'share-token-from-url',
  'password123' // nếu file có mật khẩu
);
```

---

## 🗑️ 3. Trash (Thùng rác)

### Lấy danh sách file trong thùng rác
```typescript
const trashedFiles = await fileService.getTrashFiles();
```

### Khôi phục file
```typescript
const restoredFile = await fileService.restoreFile('file-id-123');
```

### Xóa vĩnh viễn
```typescript
await fileService.permanentDeleteFile('file-id-123');
```

### Xóa toàn bộ thùng rác
```typescript
await fileService.emptyTrash();
```

---

## 🔍 4. Search

### Tìm kiếm file theo tên
```typescript
const results = await fileService.searchFiles('báo cáo');
// Trả về array của FileItem
```

---

## 🧩 5. Redux Integration

### Fetch files vào Redux
```typescript
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFiles } from '../store/fileSlice';

function FileList() {
  const dispatch = useDispatch();
  const { files, isLoading } = useSelector((state: RootState) => state.files);
  
  useEffect(() => {
    dispatch(fetchFiles()); // hoặc fetchFiles(parentId)
  }, [dispatch]);
  
  if (isLoading) return <div>Loading...</div>;
  
  return (
    <div>
      {files.map(file => (
        <div key={file.id}>{file.name}</div>
      ))}
    </div>
  );
}
```

### Select files
```typescript
import { toggleSelectFile, selectAllFiles, clearSelection } from '../store/fileSlice';

// Chọn 1 file
dispatch(toggleSelectFile('file-id-123'));

// Chọn tất cả
dispatch(selectAllFiles());

// Bỏ chọn tất cả
dispatch(clearSelection());

// Lấy danh sách file đã chọn
const selectedFiles = useSelector((state: RootState) => state.files.selectedFiles);
```

### Thay đổi View Mode
```typescript
import { setViewMode } from '../store/fileSlice';

dispatch(setViewMode('grid')); // hoặc 'list'
```

### Upload Progress
```typescript
const uploadProgress = useSelector((state: RootState) => state.files.uploadProgress);

// uploadProgress = { 'file1.pdf': 45, 'file2.jpg': 78, ... }

Object.entries(uploadProgress).map(([fileName, progress]) => (
  <div key={fileName}>
    {fileName}: {progress}%
  </div>
));
```

---

## 🛠️ 6. Error Handling

```typescript
try {
  const files = await fileService.getFiles();
} catch (error: any) {
  if (error.response) {
    // Server responded with error
    console.error('Server error:', error.response.data.message);
    console.error('Status code:', error.response.status);
  } else if (error.request) {
    // Request was made but no response
    console.error('Network error:', error.message);
  } else {
    // Something else happened
    console.error('Error:', error.message);
  }
}
```

---

## 📊 7. File Types Interface

```typescript
interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  size: number;              // in bytes
  mimeType?: string;         // 'image/png', 'video/mp4', 'application/pdf'
  parentId: string | null;
  path: string;              // '/folder1/folder2'
  isShared: boolean;
  isFavorite: boolean;
  createdAt: string;         // ISO date string
  updatedAt: string;
  thumbnailUrl?: string;     // URL for thumbnail
  previewUrl?: string;       // URL for preview
}
```

---

## 🎨 8. Utils Helpers

### Format file size
```typescript
import { formatFileSize } from '../utils/fileUtils';

formatFileSize(1024);        // "1 KB"
formatFileSize(1048576);     // "1 MB"
formatFileSize(5242880);     // "5 MB"
```

### Format date
```typescript
import { formatDate } from '../utils/fileUtils';

formatDate('2024-03-20T10:30:00Z');  // "2 phút trước"
formatDate('2024-03-15T10:30:00Z');  // "5 ngày trước"
```

### Get file icon
```typescript
import { getFileIconAndColor } from '../utils/fileUtils';

const { icon, color } = getFileIconAndColor('image/png', 'file');
// icon: 'image', color: 'text-green-500'
```

### Validate file before upload
```typescript
import { validateFile } from '../utils/fileUtils';

const file = new File(['content'], 'large-file.pdf');
const { valid, error } = validateFile(file, 100); // max 100MB

if (!valid) {
  alert(error);
}
```

---

## 🔄 9. Full Example: Upload Component

```typescript
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { uploadFiles } from '../store/fileSlice';
import { RootState } from '../store/store';
import { validateFile } from '../utils/fileUtils';
import { toast } from 'sonner';

function UploadButton() {
  const dispatch = useDispatch();
  const uploadProgress = useSelector((state: RootState) => state.files.uploadProgress);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // Validate files
    for (const file of files) {
      const { valid, error } = validateFile(file, 100);
      if (!valid) {
        toast.error(error);
        return;
      }
    }
    
    // Upload
    dispatch(uploadFiles({
      files,
      parentId: undefined, // upload to root
      onProgress: (progress) => {
        console.log('Progress:', progress);
      }
    }))
    .unwrap()
    .then(() => {
      toast.success('Upload thành công!');
    })
    .catch((error) => {
      toast.error('Upload thất bại: ' + error.message);
    });
  };
  
  return (
    <div>
      <input
        type="file"
        multiple
        onChange={handleFileChange}
        style={{ display: 'none' }}
        id="file-upload"
      />
      <label htmlFor="file-upload">
        <button as="span">Upload Files</button>
      </label>
      
      {/* Show progress */}
      {Object.entries(uploadProgress).map(([fileName, progress]) => (
        <div key={fileName}>
          {fileName}: {progress}%
          <div style={{ width: `${progress}%`, height: 4, background: 'blue' }} />
        </div>
      ))}
    </div>
  );
}
```

---

## 📌 Best Practices

1. **Luôn handle errors**: Dùng try-catch khi gọi API
2. **Show loading state**: Dùng `isLoading` từ Redux
3. **Toast notifications**: Dùng `sonner` để thông báo thành công/lỗi
4. **Validate input**: Validate trước khi gọi API
5. **Type safety**: Luôn dùng TypeScript interfaces
6. **Clean up**: Clear error states sau khi xử lý

---

**Cập nhật lần cuối**: 2024
