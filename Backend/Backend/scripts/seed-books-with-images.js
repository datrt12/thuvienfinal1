import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Book } from '../model/Book.js';

dotenv.config();

async function seedBooksWithImages() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/minilibrary');
    console.log('✅ Kết nối MongoDB thành công');

    // Xóa tất cả sách cũ
    await Book.deleteMany({});
    console.log('🗑️  Đã xóa tất cả sách cũ');

    // Dữ liệu mẫu với hình ảnh
    const sampleBooks = [
      {
        maTaiLieu: 'BK-001',
        nhanDe: 'Lập trình Java căn bản',
        tacGia: 'Nguyễn Văn A',
        chuDe: 'Công nghệ thông tin',
        noiXuatBan: 'Nhà xuất bản Khoa học Kỹ thuật',
        namXuatBan: 2023,
        dinhDang: 'Sách',
        ngonNgu: 'Tiếng Việt',
        moTa: 'Giáo trình lập trình Java dành cho người mới bắt đầu',
        hinhAnh: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=600&fit=crop',
        location: 'Kệ A1',
        quantity: 5,
        available: true
      },
      {
        maTaiLieu: 'BK-002',
        nhanDe: 'JavaScript nâng cao',
        tacGia: 'Trần Văn B',
        chuDe: 'Web Development',
        noiXuatBan: 'Nhà xuất bản Công nghệ',
        namXuatBan: 2023,
        dinhDang: 'Sách',
        ngonNgu: 'Tiếng Việt',
        moTa: 'Hướng dẫn JavaScript nâng cao cho web developers',
        hinhAnh: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=600&fit=crop',
        location: 'Kệ A2',
        quantity: 8,
        available: true
      },
      {
        maTaiLieu: 'BK-003',
        nhanDe: 'Database Design',
        tacGia: 'Lê Thị C',
        chuDe: 'Cơ sở dữ liệu',
        noiXuatBan: 'Nhà xuất bản Kiến thức',
        namXuatBan: 2022,
        dinhDang: 'Sách',
        ngonNgu: 'Tiếng Anh',
        moTa: 'Thiết kế cơ sở dữ liệu hiệu quả',
        hinhAnh: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=600&fit=crop',
        location: 'Kệ B1',
        quantity: 3,
        available: true
      },
      {
        maTaiLieu: 'BK-004',
        nhanDe: 'Web Development với React',
        tacGia: 'Phạm Văn D',
        chuDe: 'Web Development',
        noiXuatBan: 'Nhà xuất bản Công nghệ',
        namXuatBan: 2024,
        dinhDang: 'Sách',
        ngonNgu: 'Tiếng Việt',
        moTa: 'Phát triển ứng dụng web hiện đại với React',
        hinhAnh: 'https://images.unsplash.com/photo-1633356122544-f134324ef6db?w=400&h=600&fit=crop',
        location: 'Kệ A3',
        quantity: 6,
        available: true
      },
      {
        maTaiLieu: 'BK-005',
        nhanDe: 'Clean Code',
        tacGia: 'Robert C. Martin',
        chuDe: 'Lập trình',
        noiXuatBan: 'Prentice Hall',
        namXuatBan: 2021,
        dinhDang: 'Sách',
        ngonNgu: 'Tiếng Anh',
        moTa: 'Viết mã sạch và dễ bảo trì',
        hinhAnh: 'https://images.unsplash.com/photo-1507842736343-583f20270319?w=400&h=600&fit=crop',
        location: 'Kệ C1',
        quantity: 4,
        available: true
      },
      {
        maTaiLieu: 'BK-006',
        nhanDe: 'DevOps fundamentals',
        tacGia: 'Hoàng Minh E',
        chuDe: 'Công nghệ thông tin',
        noiXuatBan: 'Nhà xuất bản Công nghệ',
        namXuatBan: 2023,
        dinhDang: 'Sách',
        ngonNgu: 'Tiếng Việt',
        moTa: 'Cơ bản về DevOps và CI/CD',
        hinhAnh: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=600&fit=crop',
        location: 'Kệ B2',
        quantity: 2,
        available: true
      },
      {
        maTaiLieu: 'BK-007',
        nhanDe: 'Python cho data science',
        tacGia: 'Nguyễn Văn F',
        chuDe: 'Công nghệ thông tin',
        noiXuatBan: 'Nhà xuất bản Kiến thức',
        namXuatBan: 2024,
        dinhDang: 'Sách',
        ngonNgu: 'Tiếng Việt',
        moTa: 'Hướng dẫn sử dụng Python cho phân tích dữ liệu',
        hinhAnh: 'https://images.unsplash.com/photo-1540575467063-178f50002000?w=400&h=600&fit=crop',
        location: 'Kệ C2',
        quantity: 7,
        available: true
      },
      {
        maTaiLieu: 'BK-008',
        nhanDe: 'Docker & Kubernetes',
        tacGia: 'Trần Văn G',
        chuDe: 'Công nghệ thông tin',
        noiXuatBan: 'Nhà xuất bản Công nghệ',
        namXuatBan: 2023,
        dinhDang: 'E-book',
        ngonNgu: 'Tiếng Anh',
        moTa: 'Containerization và orchestration với Docker & Kubernetes',
        hinhAnh: 'https://images.unsplash.com/photo-1516321318423-f06f70674ce0?w=400&h=600&fit=crop',
        location: 'Thư viện kỹ thuật',
        quantity: 5,
        available: true
      },
      {
        maTaiLieu: 'BK-009',
        nhanDe: 'CSS Advanced Layouts',
        tacGia: 'Lê Thị H',
        chuDe: 'Web Development',
        noiXuatBan: 'Nhà xuất bản Công nghệ',
        namXuatBan: 2023,
        dinhDang: 'Sách',
        ngonNgu: 'Tiếng Anh',
        moTa: 'Làm chủ các kỹ thuật CSS nâng cao',
        hinhAnh: 'https://images.unsplash.com/photo-1633356122544-f134324ef6db?w=400&h=600&fit=crop',
        location: 'Kệ D1',
        quantity: 4,
        available: true
      },
      {
        maTaiLieu: 'BK-010',
        nhanDe: 'SQL Optimization',
        tacGia: 'Phạm Văn I',
        chuDe: 'Cơ sở dữ liệu',
        noiXuatBan: 'Nhà xuất bản Kiến thức',
        namXuatBan: 2022,
        dinhDang: 'Sách',
        ngonNgu: 'Tiếng Anh',
        moTa: 'Tối ưu hóa truy vấn SQL cho hiệu năng cao',
        hinhAnh: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=600&fit=crop',
        location: 'Kệ B3',
        quantity: 3,
        available: true
      }
    ];

    // Thêm vào database
    const result = await Book.insertMany(sampleBooks);
    console.log(`✨ Đã thêm ${result.length} cuốn sách mẫu có hình ảnh`);

    // Lấy danh sách categories và locations
    const categories = await Book.distinct('chuDe');
    const locations = await Book.distinct('location');
    
    console.log('\n📚 Chủ đề:', categories);
    console.log('📍 Vị trí kệ:', locations);

    await mongoose.disconnect();
    console.log('✅ Hoàn tất seed dữ liệu');
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi seed dữ liệu:', error);
    process.exit(1);
  }
}

seedBooksWithImages();
