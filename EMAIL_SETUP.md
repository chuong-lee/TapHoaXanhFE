# Hướng dẫn cấu hình Email cho chức năng Contact

## 📧 Cấu hình Email

### 1. Tạo file `.env.local` trong thư mục gốc:

Copy file `env.example` thành `.env.local` và cập nhật thông tin:

```env
# Email Configuration
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Base URL
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 2. Cấu hình Gmail App Password:

1. **Bật 2-Factor Authentication** cho tài khoản Gmail
2. **Tạo App Password:**
   - Vào Google Account Settings
   - Security > 2-Step Verification > App passwords
   - Tạo password mới cho "Mail"
   - Copy password và paste vào `EMAIL_PASS`

### 3. Cập nhật thông tin email:

- Thay `your-email@gmail.com` bằng email Gmail của bạn
- Thay `your-app-password` bằng App Password đã tạo
- Cập nhật email nhận thông tin trong file `app/api/contact/route.ts` (dòng 47)

## 🚀 Tính năng Email

### Email gửi đến admin:
- **To:** taphoaxanhtp@gmail.com (đã cấu hình)
- **Subject:** "Liên hệ từ website: [Tiêu đề]"
- **Nội dung:** Thông tin chi tiết từ form liên hệ

### Email xác nhận cho khách hàng:
- **To:** Email của khách hàng
- **Subject:** "Xác nhận liên hệ - Tạp Hóa Xanh"
- **Nội dung:** Xác nhận đã nhận được tin nhắn

### Demo Mode:
- Nếu chưa cấu hình email, hệ thống sẽ chạy ở chế độ demo
- Thông tin liên hệ sẽ được ghi log trong console
- Hiển thị thông báo thành công cho người dùng

## 🔧 Cấu hình khác

### Thay đổi email nhận thông tin:
Trong file `app/api/contact/route.ts`, dòng 47:
```javascript
to: 'letuanminh2409@gmail.com', // Email đã được cấu hình
```

### Tùy chỉnh template email:
Có thể chỉnh sửa HTML template trong file `app/api/contact/route.ts`

## ⚠️ Lưu ý bảo mật

- Không commit file `.env.local` lên git
- Sử dụng App Password thay vì password thường
- Kiểm tra spam folder nếu không nhận được email
