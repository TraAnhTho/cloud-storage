# ☁️ CloudDrive Frontend

> Hệ thống lưu trữ và xử lý tệp tin trên Cloud - Giao diện người dùng

![React](https://img.shields.io/badge/React-18.3-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-4.0-cyan) ![Redux](https://img.shields.io/badge/Redux_Toolkit-2.0-purple)

## 🎯 Giới thiệu

CloudDrive là một ứng dụng web quản lý tệp tin trên Cloud tương tự Google Drive, được xây dựng với công nghệ hiện đại: **React 18, TypeScript, Tailwind CSS, Redux Toolkit**.

### ✨ Tính năng chính

- 🔐 **Xác thực JWT** - Đăng nhập/Đăng ký an toàn
- 📁 **Quản lý File & Folder** - Tạo, đổi tên, di chuyển, xóa
- ⬆️ **Upload đa tệp** - Drag & Drop với progress bar
- ⬇️ **Download** - File đơn hoặc folder .zip
- 👁️ **Preview** - Ảnh, Video MP4, PDF
- 🔗 **Chia sẻ** - Tạo link với password & expiry
- 🗑️ **Thùng rác** - Xóa mềm và khôi phục
- 🔍 **Tìm kiếm** - Real-time search

## 📸 Screenshots

```
[Dashboard Preview]         [Upload Zone]           [File Preview]
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm hoặc pnpm
- Backend API đã chạy (xem [BACKEND_API_CONTRACT.md](BACKEND_API_CONTRACT.md))

### Installation

```bash
# 1. Clone repository
git clone https://github.com/yourusername/clouddrive-frontend.git
cd clouddrive-frontend

# 2. Install dependencies
npm install
# hoặc
pnpm install

# 3. Tạo file .env từ template
cp .env.example .env

# 4. Cấu hình backend URL trong .env
VITE_API_URL=http://localhost:5000/api/v1

# 5. Chạy development server
npm run dev

# Mở trình duyệt tại http://localhost:5173
```

## 📂 Cấu trúc Project

```
src/app/
├── api/                    # API Services
│   ├── axiosClient.ts     # Axios với JWT interceptor
│   ├── authService.ts     # Authentication APIs
│   └── fileService.ts     # File management APIs
│
├── components/            # React Components
│   ├── layout/           # Layout components
│   └── ui/               # Shadcn UI components
│
├── pages/                # Page components
│   ├── Login.tsx
│   └── Dashboard.tsx
│
├── store/                # Redux state
│   ├── store.ts
│   ├── authSlice.ts
│   └── fileSlice.ts
│
├── hooks/                # Custom hooks
│   ├── useRedux.ts
│   ├── useFileDrop.ts
│   └── useDebounce.ts
│
├── utils/                # Utilities
│   ├── constants.ts
│   ├── fileUtils.ts
│   └── mockData.ts
│
├── types/                # TypeScript types
│   └── index.ts
│
└── routes.tsx            # React Router config
```

Chi tiết: [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)

## 🔧 Tech Stack

| Category | Technology |
|----------|-----------|
| Core | React 18.3, TypeScript |
| Build Tool | Vite 6 |
| Routing | React Router 7 |
| State Management | Redux Toolkit |
| HTTP Client | Axios |
| Styling | Tailwind CSS 4 |
| UI Components | Shadcn UI, Radix UI |
| Icons | Lucide React |
| Notifications | Sonner |
| Animations | Motion (Framer Motion) |
| Form Handling | React Hook Form |
| Drag & Drop | react-dnd |

## 📚 Documentation

- **[SETUP_COMPLETE.md](SETUP_COMPLETE.md)** - Tóm tắt những gì đã setup
- **[PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)** - Tổng quan kiến trúc
- **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - Chi tiết cấu trúc
- **[API_USAGE_GUIDE.md](API_USAGE_GUIDE.md)** - Hướng dẫn sử dụng API
- **[BACKEND_API_CONTRACT.md](BACKEND_API_CONTRACT.md)** - API contract cho Backend

## 🧪 Testing với Mock Data

Nếu chưa có backend, bạn có thể test UI với mock data:

```typescript
// src/app/utils/mockData.ts
import { mockUser, mockFiles, mockApiResponses } from './utils/mockData';

// Demo credentials
Email: demo@example.com
Password: demo123
```

## 🔑 Environment Variables

Tạo file `.env` với các biến sau:

```env
# Required
VITE_API_URL=http://localhost:5000/api/v1

# Optional
VITE_APP_NAME=CloudDrive
VITE_MAX_UPLOAD_SIZE_MB=100
```

## 📦 Build & Deploy

```bash
# Build for production
npm run build

# Output sẽ ở folder dist/
# Deploy dist/ lên hosting (Vercel, Netlify, etc.)
```

### Deploy to Vercel

```bash
npm i -g vercel
vercel --prod
```

### Deploy to Netlify

```bash
npm i -g netlify-cli
netlify deploy --prod
```

## 🎨 UI Components

Project sử dụng [Shadcn UI](https://ui.shadcn.com/) - một collection của các components được xây dựng trên Radix UI với Tailwind CSS.

Các components có sẵn:
- Button, Dialog, Dropdown Menu
- Input, Textarea, Checkbox, Select
- Toast, Progress, Skeleton
- Tabs, Accordion, Popover
- và nhiều hơn nữa...

## 🔐 Authentication Flow

```
1. User nhập email & password
2. POST /api/v1/auth/login
3. Backend trả về { user, accessToken }
4. Save token vào localStorage
5. Axios interceptor tự động gắn token vào mọi request
6. Nếu token hết hạn (401) → Redirect về /login
```

## 📤 Upload Flow

```
1. User chọn files (hoặc drag & drop)
2. Validate file size & type
3. Create FormData
4. POST /api/v1/files/upload với progress callback
5. Update Redux state → UI show progress bar
6. Success → Refresh file list
```

## 🛠️ Development

### Recommended VSCode Extensions

- ESLint
- Prettier
- Tailwind CSS IntelliSense
- TypeScript Error Lens
- Redux DevTools

### Code Style

- TypeScript strict mode
- Functional components với hooks
- Tailwind utility classes (no custom CSS)
- PascalCase cho components
- camelCase cho functions & variables

## 🐛 Common Issues

### Issue: Token không attach vào request
**Solution:** Kiểm tra `axiosClient.ts` interceptor config

### Issue: CORS error
**Solution:** Backend phải enable CORS cho frontend origin

### Issue: Upload progress không hiện
**Solution:** Kiểm tra Redux fileSlice configuration

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is for educational purposes.

## 👨‍💻 Author

**Your Name**
- Email: your.email@example.com
- GitHub: [@yourusername](https://github.com/yourusername)

## 🙏 Acknowledgments

- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Shadcn UI](https://ui.shadcn.com)
- [Redux Toolkit](https://redux-toolkit.js.org)

---

Made with ❤️ for graduation project - 2024
