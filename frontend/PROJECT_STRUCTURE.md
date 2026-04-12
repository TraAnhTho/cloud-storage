# CloudDrive - Hệ thống lưu trữ tệp tin trên Cloud

## 📁 Cấu trúc thư mục (Folder Structure)

```
/
├── src/
│   ├── app/
│   │   ├── api/                      # API Services & Axios Client
│   │   │   ├── axiosClient.ts        # Axios instance với JWT interceptor
│   │   │   ├── authService.ts        # APIs xác thực (Login/Register)
│   │   │   └── fileService.ts        # APIs quản lý file/folder
│   │   │
│   │   ├── components/               # React Components
│   │   │   ├── figma/               # Protected Figma components
│   │   │   ├── layout/              # Layout components
│   │   │   │   └── AppLayout.tsx    # Main layout với Sidebar
│   │   │   ├── ui/                  # Shadcn UI components
│   │   │   └── (các component khác sẽ thêm)
│   │   │
│   │   ├── pages/                    # Pages/Routes
│   │   │   ├── Login.tsx            # Trang đăng nhập/đăng ký
│   │   │   └── Dashboard.tsx        # Trang chính
│   │   │
│   │   ├── store/                    # Redux Toolkit Store
│   │   │   ├── store.ts             # Root store config
│   │   │   ├── authSlice.ts         # Auth state management
│   │   │   └── fileSlice.ts         # Files state management
│   │   │
│   │   ├── utils/                    # Utility functions
│   │   │   ├── constants.ts         # Hằng số & config
│   │   │   └── fileUtils.ts         # Helpers cho file
│   │   │
│   │   ├── routes.tsx                # React Router config
│   │   └── App.tsx                   # Root component
│   │
│   ├── styles/                       # CSS files
│   │   ├── index.css
│   │   ├── tailwind.css
│   │   ├── theme.css
│   │   └── fonts.css
│   │
│   └── utils/
│       └── cn.ts                     # Tailwind class merger
│
├── .env.example                      # Environment variables template
├── package.json
├── vite.config.ts
└── README.md

```

## 🚀 Cài đặt và Chạy

### 1. Clone project và cài đặt dependencies

```bash
npm install
# hoặc
pnpm install
```

### 2. Cấu hình environment variables

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Sau đó chỉnh sửa file `.env` với URL backend thực tế của bạn:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Chạy ứng dụng

```bash
npm run dev
```

## 📦 Tech Stack

- **React 18.3** - UI Library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router 7** - Routing
- **Redux Toolkit** - State management
- **Axios** - HTTP client
- **Tailwind CSS 4** - Styling
- **Shadcn UI** - UI Components
- **Lucide React** - Icons
- **Sonner** - Toast notifications
- **Motion** - Animations

## 🔧 Các file quan trọng

### 1. `/src/app/api/axiosClient.ts`

File này chứa Axios instance đã được config sẵn:
- ✅ Tự động gắn JWT Token vào mọi request
- ✅ Xử lý lỗi 401 (Unauthorized) và redirect về `/login`
- ✅ Trả về response.data để tiện sử dụng

### 2. `/src/app/api/authService.ts`

Các API liên quan đến xác thực:
- `login(email, password)` - Đăng nhập
- `register(email, password, name)` - Đăng ký
- `logout()` - Đăng xuất
- `getCurrentUser()` - Lấy thông tin user hiện tại

### 3. `/src/app/api/fileService.ts`

Các API quản lý file/folder:
- `getFiles(parentId)` - Lấy danh sách file
- `createFolder(name, parentId)` - Tạo folder
- `uploadFiles(files, parentId, onProgress)` - Upload với progress
- `downloadFile(fileId, fileName)` - Download file
- `deleteFile(fileId)` - Xóa file (chuyển vào thùng rác)
- `getTrashFiles()` - Lấy danh sách file trong thùng rác
- `restoreFile(fileId)` - Khôi phục file
- `createShareLink(fileId, password, expiresInHours)` - Tạo link chia sẻ

### 4. `/src/app/store/authSlice.ts` & `fileSlice.ts`

Redux slices để quản lý state:
- **authSlice**: User info, authentication status
- **fileSlice**: Danh sách file, upload progress, selected files, view mode

## 📋 Các bước tiếp theo

Sau khi cấu trúc đã hoàn thiện, ta sẽ xây dựng:

1. ✅ **Bước 1: Setup axiosClient và API Services** (HOÀN THÀNH)
2. 🔄 **Bước 2: Component FileList** - Hiển thị danh sách file dạng Grid/List
3. 🔄 **Bước 3: Component UploadZone** - Drag & Drop + Progress Bar
4. 🔄 **Bước 4: Component Preview Modal** - Preview ảnh/video/PDF
5. 🔄 **Bước 5: Component ShareDialog** - Tạo link chia sẻ
6. 🔄 **Bước 6: Trang Trash (Thùng rác)**
7. 🔄 **Bước 7: Context Menu & Actions**

## 🎯 Lưu ý quan trọng

### Authentication Flow
1. User login → Backend trả về `accessToken`
2. Token được lưu vào `localStorage.setItem('access_token', token)`
3. Mọi request sau đó tự động gắn token vào Header
4. Nếu token hết hạn (401), tự động redirect về `/login`

### File Upload Flow
1. User chọn file hoặc drag & drop
2. Gọi `uploadFiles()` với callback `onProgress`
3. Redux dispatch action để cập nhật progress bar
4. Sau khi upload xong, refresh danh sách file

### State Management
- **Local state (useState)**: UI state trong component (modal open/close, input value...)
- **Redux state**: Shared state giữa nhiều component (user info, file list, selected files...)

## 🛠 Utils & Helpers

### fileUtils.ts
- `formatFileSize(bytes)` - Format dung lượng file
- `formatDate(dateString)` - Format ngày giờ
- `getFileIconAndColor(mimeType)` - Lấy icon và màu cho file
- `canPreview(mimeType)` - Kiểm tra file có preview được không
- `validateFile(file)` - Validate file trước khi upload

### constants.ts
- `API_CONFIG` - Cấu hình API
- `ROUTES` - Danh sách routes
- `ERROR_MESSAGES` - Thông báo lỗi
- `SUCCESS_MESSAGES` - Thông báo thành công

## 📝 Convention

- Component names: PascalCase (`FileList`, `UploadZone`)
- File names: camelCase (`authService.ts`, `fileUtils.ts`)
- CSS classes: Tailwind utility classes
- State variables: camelCase (`isLoading`, `selectedFiles`)

---

**Tác giả**: Your Name  
**Ngày tạo**: 2024  
**Mục đích**: Đồ án tốt nghiệp - Hệ thống Cloud Storage
