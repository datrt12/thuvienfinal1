import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Student } from '../model/Student.js';

dotenv.config();

async function seedStudents() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/minilibrary');
    console.log('✅ Kết nối MongoDB thành công');

    // Xóa tất cả sinh viên cũ
    await Student.deleteMany({});
    console.log('🗑️  Đã xóa tất cả sinh viên cũ');

    // Dữ liệu mẫu
    const sampleStudents = [
      {
        name: 'Nguyễn Văn A',
        age: 20,
        class: 'K67-A',
        rollNumber: 'SV-001',
        email: 'nguyenvana@school.edu',
        status: 'active'
      },
      {
        name: 'Trần Thị B',
        age: 20,
        class: 'K67-A',
        rollNumber: 'SV-002',
        email: 'tranthib@school.edu',
        status: 'active'
      },
      {
        name: 'Phạm Văn C',
        age: 21,
        class: 'K67-B',
        rollNumber: 'SV-003',
        email: 'phamvanc@school.edu',
        status: 'active'
      },
      {
        name: 'Hoàng Thị D',
        age: 21,
        class: 'K67-B',
        rollNumber: 'SV-004',
        email: 'hoangthid@school.edu',
        status: 'active'
      },
      {
        name: 'Lê Văn E',
        age: 22,
        class: 'K66-A',
        rollNumber: 'SV-005',
        email: 'levane@school.edu',
        status: 'inactive'
      }
    ];

    // Thêm vào database
    const result = await Student.insertMany(sampleStudents);
    console.log(`✨ Đã thêm ${result.length} sinh viên mẫu`);

    // Lấy danh sách classes
    const classes = await Student.distinct('class');
    
    console.log('\n📚 Danh sách lớp:', classes);
    console.log('👥 Tổng sinh viên:', await Student.countDocuments());

    await mongoose.disconnect();
    console.log('✅ Hoàn tất seed dữ liệu');
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi:', error);
    process.exit(1);
  }
}

seedStudents();
