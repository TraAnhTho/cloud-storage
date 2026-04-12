# ☁️ CloudDrive Frontend - Tổng quan dự án

## 📝 Giới thiệu

CloudDrive là hệ thống lưu trữ và xử lý tệp tin trên Cloud, tương tự như Google Drive, được xây dựng với ReactJS, TypeScript, Tailwind CSS và Redux Toolkit.

## ✨ Tính năng chính

### 🔐 1. Authentication (Xác thực)
- ✅ Đăng nhập bằng email & password
- ✅ Đăng ký tài khoản mới
- ✅ JWT Token authentication với auto-refresh
- ✅ Protected routes (redirect nếu chưa đăng nhập)
- ✅ Auto logout khi token hết hạn

### 📁 2. Quản lý File & Folder
- ✅ Hiển thị danh sách file dạng Grid/List view
- ✅ Tạo folder mới
- ✅ Đổi tên file/folder
- ✅ Di chuyển file/folder
- ✅ Xóa mềm (chuyển vào thùng rác)
- ✅ Select multiple files
- ✅ Sort & Filter files

### ⬆️ 3. Upload Files
- ✅ Upload đa tệp (multi-file upload)
- ✅ Drag & Drop support
- ✅ Progress bar hiển thị tiến trình
- ✅ Validate file size & type
- ✅ Upload vào folder cụ thể

### ⬇️ 4. Download Files
- ✅ Download single file
- ✅ Download folder dạng .zip
- ✅ Auto trigger browser download

### 👁️ 5. Preview Files
- ✅ Preview ảnh (PNG, JPG, GIF, WebP)
- ✅ Preview video (MP4)
- ✅ Preview PDF documents
- ✅ Fullscreen modal preview

### 🔗 6. Share Files
- ✅ Tạo share link với expiration time
- ✅ Bảo vệ share link bằng password
- ✅ Copy link to clipboard
- ✅ Public access (không cần đăng nhập)

### 🗑️ 7. Trash (Thùng rác)
- ✅ Xem file đã xóa
- ✅ Khôi phục file
- ✅ Xóa vĩnh viễn
- ✅ Empty trash (xóa toàn bộ)

### 🔍 8. Search
- ✅ Tìm kiếm file theo tên
- ✅ Real-time search với debounce
- ✅ Highlight search results

## 🏗️ Kiến trúc Frontend

```
┌─────────────────────────────────────────────────┐
│                  React App                       │
│                                                  │
│  ┌──────────────────────────────────────────┐  │
│  │         React Router (Routes)             │  │
│  │  /login, /, /folder/:id, /trash, etc     │  │
│  └──────────────────────────────────────────┘  │
│                                                  │
│  ┌──────────────────────────────────────────┐  │
│  │      Redux Store (State Management)       │  │
│  │  • authSlice: user, isAuthenticated       │  │
│  │  • fileSlice: files, uploadProgress       │  │
│  └──────────────────────────────────────────┘  │
│                                                  │
│  ┌──────────────────────────────────────────┐  │
│  │         API Services (Axios)              │  │
│  │  • authService: login, register           │  │
│  │  • fileService: CRUD, upload, download    │  │
│  └──────────────────────────────────────────┘  │
│                                                  │
│  ┌──────────────────────────────────────────┐  │
│  │         UI Components (Shadcn)            │  │
│  │  • FileList, UploadZone, PreviewModal     │  │
│  │  • Button, Dialog, Progress, Toast        │  │
│  └──────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
                      ↕️
            HTTP Requests (Axios)
                      ↕️
┌─────────────────────────────────────────────────┐
│            Backend API (Node.js)                 │
│  • JWT Authentication                            │
│  • File Storage (Cloud/Local)                    │
│  • PostgreSQL/MongoDB Database                   │
└─────────────────────────────────────────────────┘
```

## 📂 Cấu trúc thư mục quan trọng

```
src/app/
├── api/                    # API layer
│   ├── axiosClient.ts     # Axios config với JWT interceptor
│   ├── authService.ts     # Auth APIs
│   └── fileService.ts     # File APIs
│
├── components/
│   ├── layout/            # Layout components
│   └── ui/                # Shadcn UI components
│
├── pages/                 # Page components
│   ├── Login.tsx
│   └── Dashboard.tsx
│
├── store/                 # Redux state
│   ├── store.ts
│   ├── authSlice.ts
│   └── fileSlice.ts
│
├── utils/                 # Utility functions
│   ├── constants.ts
│   └── fileUtils.ts
│
└── routes.tsx             # React Router config
```

## 🔧 Tech Stack chi tiết

| Category | Technology | Purpose |
|----------|-----------|---------|
| **Core** | React 18.3 | UI Framework |
| **Language** | TypeScript | Type safety |
| **Build Tool** | Vite | Fast development & build |
| **Routing** | React Router 7 | Client-side routing |
| **State Management** | Redux Toolkit | Global state |
| **HTTP Client** | Axios | API requests |
| **Styling** | Tailwind CSS 4 | Utility-first CSS |
| **UI Components** | Shadcn UI | Pre-built components |
| **Icons** | Lucide React | Beautiful icons |
| **Notifications** | Sonner | Toast messages |
| **Animations** | Motion (Framer Motion) | Smooth animations |

## 🚀 Quy trình phát triển

### Phase 1: Setup & Authentication ✅
- [x] Cấu trúc project
- [x] Axios client với JWT interceptor
- [x] Auth services (login, register)
- [x] Redux store setup
- [x] Login/Register page
- [x] Protected routes

### Phase 2: File Management (Next)
- [ ] FileList component (Grid/List view)
- [ ] File/Folder icons và actions
- [ ] Create folder dialog
- [ ] Rename file/folder
- [ ] Delete confirmation

### Phase 3: Upload & Download
- [ ] Upload zone với drag & drop
- [ ] Progress bar component
- [ ] Multi-file upload handler
- [ ] Download file/folder

### Phase 4: Preview & Share
- [ ] Preview modal (image, video, PDF)
- [ ] Share dialog
- [ ] Password protection UI
- [ ] Copy link functionality

### Phase 5: Trash & Search
- [ ] Trash page
- [ ] Restore/Delete permanently
- [ ] Search bar integration
- [ ] Search results view

### Phase 6: Polish & Optimization
- [ ] Loading skeletons
- [ ] Error boundaries
- [ ] Performance optimization
- [ ] Mobile responsive
- [ ] Dark mode (optional)

## 🔑 Key Features Implementation

### 1. JWT Authentication Flow
```typescript
User Login
    ↓
Backend returns { accessToken, user }
    ↓
Save token to localStorage
    ↓
Axios interceptor auto-attach token to every request
    ↓
If 401 error → Clear token → Redirect to /login
```

### 2. File Upload Flow
```typescript
User selects files
    ↓
Validate file size/type
    ↓
Create FormData
    ↓
POST to /files/upload with onUploadProgress callback
    ↓
Update Redux state with progress percentage
    ↓
Show progress bar in UI
    ↓
On success → Refresh file list
```

### 3. State Management Strategy
```typescript
// Local State (useState)
- Modal open/close
- Form inputs
- UI toggles

// Redux State
- User authentication
- File list
- Upload progress
- Selected files
- View mode (grid/list)
```

## 📱 Responsive Design

- **Desktop (1024px+)**: Full sidebar + main content
- **Tablet (768px - 1023px)**: Collapsible sidebar
- **Mobile (<768px)**: Bottom navigation + hamburger menu

## 🎨 Design System

### Colors
- **Primary**: Blue (#3B82F6)
- **Success**: Green (#10B981)
- **Warning**: Yellow (#F59E0B)
- **Error**: Red (#EF4444)
- **Background**: Gray-50 (#F9FAFB)

### Typography
- **Headers**: Inter font, semibold
- **Body**: Inter font, regular
- **Code**: Fira Code

## 📊 Performance Considerations

1. **Lazy Loading**: Load components only when needed
2. **Virtual Scrolling**: For large file lists
3. **Image Optimization**: Compress thumbnails
4. **Debounce Search**: Reduce API calls
5. **Memoization**: Use React.memo for expensive components

## 🧪 Testing Strategy (Future)

- **Unit Tests**: Jest + React Testing Library
- **Integration Tests**: Test Redux actions
- **E2E Tests**: Playwright/Cypress

## 📚 Documentation

- `PROJECT_STRUCTURE.md` - Chi tiết cấu trúc thư mục
- `API_USAGE_GUIDE.md` - Hướng dẫn sử dụng API
- `README.md` - Quick start guide

## 🤝 Contribution Guidelines

1. Follow TypeScript conventions
2. Use Tailwind classes (no custom CSS)
3. Component naming: PascalCase
4. File naming: camelCase
5. Always add JSDoc comments for functions

## 🐛 Common Issues & Solutions

### Issue 1: Token not attaching to requests
**Solution**: Check axiosClient.ts interceptor configuration

### Issue 2: Upload progress not showing
**Solution**: Ensure Redux fileSlice is properly configured

### Issue 3: CORS errors
**Solution**: Backend must allow CORS from frontend origin

## 📞 Support & Contact

- **Email**: your.email@example.com
- **GitHub**: github.com/yourusername/clouddrive
- **Documentation**: docs.clouddrive.com

---

**Version**: 1.0.0  
**Last Updated**: March 2024  
**Status**: ✅ Phase 1 Complete | 🔄 Phase 2 In Progress
