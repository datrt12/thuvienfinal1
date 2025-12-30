# Hướng dẫn Thêm Hình ảnh cho Sách

## Tổng quan
Bạn có thể thêm hình ảnh cho sách bằng cách nhập URL hình ảnh. Hình ảnh sẽ được hiển thị:
- **Admin panel**: Trong bảng danh sách sách
- **User profile**: Trong thẻ sách khi tìm kiếm

## Cập nhật Backend

### 1. Schema Model (✅ Hoàn thành)
File: `Backend/Backend/model/Book.js`
- Thêm trường: `hinhAnh: { type: String }` - URL hình ảnh

### 2. Controller (✅ Hoàn thành)
File: `Backend/Backend/controller/bookController.js`
- Cập nhật `createBook()` để nhận tham số `hinhAnh`
- Cập nhật form để lưu `hinhAnh`

## Cập nhật Admin Panel

### 1. HTML Form (✅ Hoàn thành)
File: `Frontend/admin-profile/books.html`
- Thêm input cho form thêm sách: `<input type="url" name="hinhAnh">`
- Thêm input cho form sửa sách: `<input type="url" name="hinhAnh">`
- Cập nhật header table thêm cột "Hình ảnh"

### 2. JavaScript (✅ Hoàn thành)
File: `Frontend/admin-profile/js/books-new.js`
- Cập nhật hàm `editBook()` để populate hình ảnh
- Cập nhật submit handler để gửi `hinhAnh`
- Cập nhật `renderTable()` để hiển thị ảnh thu nhỏ

## Cập nhật User Profile

File: `Frontend/user-profile/js/books.js`
- Cập nhật `renderBooks()` để hiển thị ảnh trong thẻ sách

## Sử dụng

### Thêm sách mới
1. Click "➕ Thêm sách" ở admin panel
2. Điền các thông tin sách
3. **URL Hình ảnh**: Nhập link ảnh (ví dụ: `https://example.com/image.jpg`)
4. Click "Lưu sách"

### Sửa sách
1. Click "Sửa" trên sách cần chỉnh sửa
2. Chỉnh sửa URL hình ảnh nếu cần
3. Click "Cập nhật sách"

### Nguồn hình ảnh
- **Unsplash** (Miễn phí): https://unsplash.com
- **Pexels** (Miễn phí): https://pexels.com
- **AWS S3, Google Cloud Storage** (Lưu trữ)
- **Link hình ảnh bất kỳ** (miễn là công khai)

Ví dụ URL:
```
https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=600&fit=crop
```

## Seed dữ liệu mẫu

File mới: `Backend/Backend/scripts/seed-books-with-images.js`

Chạy để insert 10 sách mẫu có hình ảnh:
```bash
node scripts/seed-books-with-images.js
```

## Hiển thị

### Admin Panel
- Bảng danh sách: Ảnh hiển thị thu nhỏ (max 50px x 80px)
- Nếu không có URL: Hiển thị dấu "—"

### User Profile
- Thẻ sách: Ảnh hiển thị lớn hơn (max 100% width, max 150px height)
- Nếu không có URL: Thẻ sách vẫn bình thường

## Ghi chú
- URL phải là link công khai (không cần download)
- Hình ảnh sẽ tự động cache bởi trình duyệt
- Nếu link hết hạn, ảnh sẽ không hiển thị (không ảnh hưởng dữ liệu)
