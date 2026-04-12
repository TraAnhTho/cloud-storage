# 📡 Backend API Contract - CloudDrive

> Document này dành cho Backend Developer để biết Frontend cần những API endpoints nào

## 🔐 Authentication Endpoints

### POST `/api/v1/auth/register`
Đăng ký tài khoản mới

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "Nguyễn Văn A"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-uuid",
      "email": "user@example.com",
      "name": "Nguyễn Văn A",
      "avatar": null,
      "createdAt": "2024-03-20T10:00:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "optional-refresh-token"
  }
}
```

---

### POST `/api/v1/auth/login`
Đăng nhập

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-uuid",
      "email": "user@example.com",
      "name": "Nguyễn Văn A",
      "avatar": "https://...",
      "storageUsed": 1610612736,
      "storageLimit": 16106127360
    },
    "accessToken": "jwt-token-here",
    "refreshToken": "optional"
  }
}
```

**Error (401):**
```json
{
  "success": false,
  "error": "Email hoặc mật khẩu không đúng"
}
```

---

### POST `/api/v1/auth/logout`
Đăng xuất (invalidate token)

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Đăng xuất thành công"
}
```

---

### GET `/api/v1/auth/me`
Lấy thông tin user hiện tại

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "user-uuid",
    "email": "user@example.com",
    "name": "Nguyễn Văn A",
    "avatar": "https://...",
    "storageUsed": 1610612736,
    "storageLimit": 16106127360
  }
}
```

---

## 📁 File Management Endpoints

### GET `/api/v1/files`
Lấy danh sách file/folder

**Headers:** `Authorization: Bearer <token>`

**Query Params:**
- `parentId` (optional): ID của folder cha. Nếu không có = root folder
- `page` (optional): Số trang (default: 1)
- `pageSize` (optional): Số item/trang (default: 50)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "file-uuid",
      "name": "Báo cáo.pdf",
      "type": "file",
      "size": 2458624,
      "mimeType": "application/pdf",
      "parentId": null,
      "path": "/Báo cáo.pdf",
      "isShared": false,
      "isFavorite": true,
      "createdAt": "2024-03-20T09:15:00Z",
      "updatedAt": "2024-03-20T09:15:00Z",
      "thumbnailUrl": "https://...",
      "previewUrl": "https://..."
    },
    {
      "id": "folder-uuid",
      "name": "Tài liệu",
      "type": "folder",
      "size": 0,
      "parentId": null,
      "path": "/Tài liệu",
      "isShared": false,
      "isFavorite": false,
      "createdAt": "2024-03-15T10:30:00Z",
      "updatedAt": "2024-03-20T14:20:00Z"
    }
  ]
}
```

---

### GET `/api/v1/files/:fileId`
Lấy chi tiết 1 file/folder

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "file-uuid",
    "name": "Document.pdf",
    "type": "file",
    "size": 1048576,
    "mimeType": "application/pdf",
    "parentId": "folder-uuid",
    "path": "/Folder/Document.pdf",
    "isShared": true,
    "isFavorite": false,
    "createdAt": "2024-03-20T10:00:00Z",
    "updatedAt": "2024-03-20T10:00:00Z",
    "owner": {
      "id": "user-uuid",
      "name": "Nguyễn Văn A",
      "email": "user@example.com"
    }
  }
}
```

---

### POST `/api/v1/folders`
Tạo folder mới

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "name": "Tên Folder",
  "parentId": "parent-folder-uuid" // optional
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "new-folder-uuid",
    "name": "Tên Folder",
    "type": "folder",
    "size": 0,
    "parentId": "parent-folder-uuid",
    "path": "/Parent/Tên Folder",
    "isShared": false,
    "isFavorite": false,
    "createdAt": "2024-03-20T10:00:00Z",
    "updatedAt": "2024-03-20T10:00:00Z"
  }
}
```

---

### PATCH `/api/v1/files/:fileId`
Đổi tên file/folder

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "name": "Tên mới.pdf"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    // ... file object with updated name
  }
}
```

---

### PATCH `/api/v1/files/:fileId/move`
Di chuyển file/folder

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "parentId": "new-parent-folder-uuid"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    // ... file object with updated parentId and path
  }
}
```

---

### DELETE `/api/v1/files/:fileId`
Xóa mềm (chuyển vào thùng rác)

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Đã chuyển vào thùng rác"
}
```

---

### POST `/api/v1/files/upload`
Upload file (có thể multi-file)

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Form Data:**
- `files`: File[] (multiple files)
- `parentId`: string (optional)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "success": true,
      "file": {
        "id": "file-uuid",
        "name": "uploaded-file.pdf",
        "type": "file",
        "size": 1048576,
        // ... other file properties
      }
    }
  ]
}
```

**Important**: Backend cần hỗ trợ streaming để Frontend có thể theo dõi progress

---

### GET `/api/v1/files/:fileId/download`
Download file

**Headers:** `Authorization: Bearer <token>`

**Response:** Binary file stream

**Headers in response:**
- `Content-Type`: file mime type
- `Content-Disposition`: `attachment; filename="filename.pdf"`

---

### GET `/api/v1/folders/:folderId/download`
Download folder dạng .zip

**Headers:** `Authorization: Bearer <token>`

**Response:** Binary .zip file stream

**Headers in response:**
- `Content-Type`: `application/zip`
- `Content-Disposition`: `attachment; filename="foldername.zip"`

---

### GET `/api/v1/files/:fileId/preview`
Stream file để preview (ảnh, video, PDF)

**Headers:** `Authorization: Bearer <token>`

**Response:** Binary file stream

**Note:** Không cần `Content-Disposition: attachment` để browser có thể preview

---

## 🔗 Share Endpoints

### POST `/api/v1/files/:fileId/share`
Tạo link chia sẻ

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: application/json`

**Request Body:**
```json
{
  "password": "optional-password",
  "expiresInHours": 24 // optional
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "shareUrl": "https://clouddrive.com/share/abc123xyz",
    "shareToken": "abc123xyz",
    "expiresAt": "2024-03-21T10:00:00Z"
  }
}
```

---

### POST `/api/v1/share/access`
Truy cập file qua share link (public, không cần auth token)

**Headers:** `Content-Type: application/json`

**Request Body:**
```json
{
  "shareToken": "abc123xyz",
  "password": "password-if-protected"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "file-uuid",
    "name": "Shared File.pdf",
    "type": "file",
    "size": 1048576,
    "mimeType": "application/pdf",
    "downloadUrl": "https://...",
    "previewUrl": "https://..."
  }
}
```

**Error (401):**
```json
{
  "success": false,
  "error": "Mật khẩu không đúng"
}
```

---

## 🗑️ Trash Endpoints

### GET `/api/v1/trash`
Lấy danh sách file trong thùng rác

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "file-uuid",
      "name": "Old File.pdf",
      "type": "file",
      "size": 1048576,
      "deletedAt": "2024-03-10T14:30:00Z",
      // ... other properties
    }
  ]
}
```

---

### POST `/api/v1/trash/:fileId/restore`
Khôi phục file từ thùng rác

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    // ... restored file object
  }
}
```

---

### DELETE `/api/v1/trash/:fileId`
Xóa vĩnh viễn file

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Đã xóa vĩnh viễn"
}
```

---

### DELETE `/api/v1/trash/empty`
Xóa toàn bộ thùng rác

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "message": "Đã làm sạch thùng rác"
}
```

---

## 🔍 Search Endpoint

### GET `/api/v1/files/search`
Tìm kiếm file theo tên

**Headers:** `Authorization: Bearer <token>`

**Query Params:**
- `q`: Search query (required)
- `type`: 'file' | 'folder' (optional)
- `minSize`: number (optional)
- `maxSize`: number (optional)

**Response (200):**
```json
{
  "success": true,
  "data": [
    // ... array of matching files
  ],
  "total": 10
}
```

---

## 🚨 Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": "Validation error message",
  "errors": {
    "email": ["Email không hợp lệ"],
    "password": ["Mật khẩu tối thiểu 8 ký tự"]
  }
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Token không hợp lệ hoặc đã hết hạn"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "File không tồn tại"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Lỗi server, vui lòng thử lại sau"
}
```

---

## 📝 Notes

1. **JWT Token**: Frontend gửi token qua header `Authorization: Bearer <token>`
2. **CORS**: Backend phải enable CORS cho frontend origin
3. **File Upload**: Hỗ trợ streaming để frontend track progress
4. **File Download**: Stream binary data, không JSON
5. **Response Format**: Luôn wrap data trong `{ success, data, error }`
6. **Date Format**: ISO 8601 string (`2024-03-20T10:00:00Z`)
7. **File Size**: Đơn vị bytes

---

**Frontend Ready**: ✅  
**Backend Required**: Implement các endpoints trên
