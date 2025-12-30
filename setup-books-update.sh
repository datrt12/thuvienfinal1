#!/bin/bash

# 🚀 CẬP NHẬT MÔ HÌNH SÁCH - SCRIPT CÀI ĐẶT NHANH
# 
# Script này sẽ giúp bạn cài đặt toàn bộ cập nhật mô hình sách
# Chạy: ./setup-books-update.sh
# Hoặc: bash setup-books-update.sh

set -e  # Dừng lại nếu có lỗi

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║         CẬP NHẬT MÔ HÌNH SÁCH - INSTALLATION WIZARD             ║"
echo "╚════════════════════════════════════════════════════════════════╝"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Node.js is installed
echo -e "\n${BLUE}📋 Kiểm tra môi trường...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js không được cài đặt${NC}"
    echo "Vui lòng cài đặt Node.js từ https://nodejs.org"
    exit 1
fi
echo -e "${GREEN}✅ Node.js được tìm thấy: $(node -v)${NC}"

# Check if MongoDB is accessible
echo -e "\n${BLUE}🔍 Kiểm tra MongoDB...${NC}"
if command -v mongosh &> /dev/null; then
    echo -e "${GREEN}✅ MongoDB CLI được tìm thấy${NC}"
else
    echo -e "${YELLOW}⚠️  MongoDB CLI không được tìm thấy${NC}"
    echo "Nhưng MongoDB server vẫn có thể đang chạy nếu bạn cài đặt từ docker hoặc Atlas"
fi

# Confirm update
echo -e "\n${BLUE}❓ Bạn có sách cũ trong database không?${NC}"
echo "1. Có (chạy migration script)"
echo "2. Không / Đây là fresh install"
read -p "Chọn (1 hoặc 2): " has_old_data

# Install/Update packages (if needed)
echo -e "\n${BLUE}📦 Kiểm tra dependencies...${NC}"
cd Backend/Backend
if [ ! -d "node_modules" ]; then
    echo "Cài đặt dependencies..."
    npm install > /dev/null 2>&1
    echo -e "${GREEN}✅ Dependencies được cài đặt${NC}"
else
    echo -e "${GREEN}✅ Dependencies đã sẵn có${NC}"
fi

# Run migration if user has old data
if [ "$has_old_data" = "1" ]; then
    echo -e "\n${BLUE}🔄 Chạy migration script...${NC}"
    echo "Lưu ý: Script này sẽ ánh xạ dữ liệu cũ sang schema mới"
    echo "Chắc chắn rằng MongoDB đang chạy..."
    read -p "Tiếp tục? (y/n): " confirm
    
    if [ "$confirm" = "y" ] || [ "$confirm" = "Y" ]; then
        node scripts/migrate-books.js
        echo -e "${GREEN}✅ Migration hoàn tất${NC}"
    else
        echo -e "${YELLOW}⏭️  Bỏ qua migration${NC}"
    fi
fi

# Run verification
echo -e "\n${BLUE}✅ Xác nhận cài đặt...${NC}"
echo "Chạy verification script..."
if node scripts/verify-book-update.js; then
    echo -e "${GREEN}✅ Tất cả kiểm tra thành công!${NC}"
else
    echo -e "${RED}❌ Một số kiểm tra thất bại${NC}"
    echo "Vui lòng kiểm tra các lỗi ở trên"
    exit 1
fi

# Summary
echo -e "\n${GREEN}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                  ✨ CÀI ĐẶT HOÀN TẤT ✨                         ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════════╝${NC}"

echo -e "\n${BLUE}📖 Tài liệu hữu ích:${NC}"
echo "1. QUICK_SETUP_BOOKS.md      - Hướng dẫn nhanh chóng"
echo "2. BOOK_MODEL_UPDATE.md      - Hướng dẫn chi tiết"
echo "3. BOOK_MODEL_CHANGES_DETAILED.md - Tài liệu kỹ thuật"

echo -e "\n${BLUE}🚀 Bước tiếp theo:${NC}"
echo "1. Khởi động backend: npm start"
echo "2. Mở frontend: http://localhost:8000/Frontend/admin-profile/index.html"
echo "3. Thử thêm sách mới!"

echo -e "\n${BLUE}📊 Dữ liệu cơ sở dữ liệu đã cập nhật:${NC}"
echo "  ❌ Bỏ: title, bookID, author, category, description, year (nếu riêng)"
echo "  ✅ Mới: maTaiLieu, nhanDe, tacGia, chuDe, noiXuatBan, namXuatBan"
echo "  ✅ Mới: dinhDang, ngonNgu, moTa"

echo -e "\n${BLUE}💡 Ghi chú:${NC}"
echo "  • Tất cả tên trường giờ là tiếng Việt"
echo "  • Tất cả form (thêm/sửa) đã được cập nhật"
echo "  • API endpoints vẫn giữ nguyên (/api/books, etc.)"
echo "  • Quay lại phần cũ: khôi phục từ git backup"

echo -e "\n${YELLOW}⚠️  Nếu gặp lỗi:${NC}"
echo "  1. Xóa cache browser: Ctrl+Shift+Delete"
echo "  2. Kiểm tra MongoDB đang chạy"
echo "  3. Kiểm tra console (F12) cho lỗi"
echo "  4. Xem BOOK_MODEL_UPDATE.md mục Troubleshooting"

echo ""
