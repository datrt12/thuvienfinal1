import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Book } from '../model/Book.js';

dotenv.config();

async function seedBooks() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/minilibrary');
    console.log('✅ Kết nối MongoDB thành công');

    // Xóa tất cả sách cũ
    await Book.deleteMany({});
    console.log('🗑️  Đã xóa tất cả sách cũ');

    // Dữ liệu mẫu
    const sampleBooks = [
      {
        title: 'Lập trình Java căn bản',
        bookID: 'BK-001',
        author: 'Nguyễn Văn A',
        category: 'Giáo trình',
        description: 'Giáo trình lập trình Java dành cho người mới bắt đầu',
        year: 2023,
        location: 'A1',
        quantity: 5,
        available: true
      },
      {
        title: 'JavaScript nâng cao',
        bookID: 'BK-002',
        author: 'Trần Văn B',
        category: 'Giáo trình',
        description: 'Hướng dẫn JavaScript nâng cao cho web developers',
        year: 2023,
        location: 'A2',
        quantity: 8,
        available: true
      },
      {
        title: 'Database Design',
        bookID: 'BK-003',
        author: 'Lê Thị C',
        category: 'Tham khảo',
        description: 'Thiết kế cơ sở dữ liệu hiệu quả',
        year: 2022,
        location: 'B1',
        quantity: 3,
        available: true
      },
      {
        title: 'Web Development với React',
        bookID: 'BK-004',
        author: 'Phạm Văn D',
        category: 'Giáo trình',
        description: 'Phát triển ứng dụng web hiện đại với React',
        year: 2024,
        location: 'A3',
        quantity: 6,
        available: true
      },
      {
        title: 'Clean Code',
        bookID: 'BK-005',
        author: 'Robert C. Martin',
        category: 'Tham khảo',
        description: 'Viết mã sạch và dễ bảo trì',
        year: 2021,
        location: 'C1',
        quantity: 4,
        available: true
      },
      {
        title: 'Devops fundamentals',
        bookID: 'BK-006',
        author: 'Hoàng Minh E',
        category: 'Văn học',
        description: 'Cơ bản về DevOps và CI/CD',
        year: 2023,
        location: 'B2',
        quantity: 2,
        available: true
      }
    ];

    // Thêm vào database
    const result = await Book.insertMany(sampleBooks);
    console.log(`✨ Đã thêm ${result.length} cuốn sách mẫu`);

    // Lấy danh sách categories và locations
    const categories = await Book.distinct('category');
    const locations = await Book.distinct('location');
    
    console.log('\n📚 Thể loại:', categories);
    console.log('📍 Vị trí kệ:', locations);

    await mongoose.disconnect();
    console.log('✅ Hoàn tất seed dữ liệu');
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi:', error);
    process.exit(1);
  }
}

seedBooks();
