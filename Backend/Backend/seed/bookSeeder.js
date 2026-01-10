import { Book } from "../model/Book.js";

// Dữ liệu mẫu cho testing
const sampleBooks = [
  {
    maTaiLieu: "TL001",
    nhanDe: "Lập trình hướng đối tượng",
    tacGia: "Nguyễn Văn A",
    chuDe: "Công nghệ thông tin",
    noiXuatBan: "Nhà xuất bản Khoa học",
    namXuatBan: 2023,
    dinhDang: "Sách giáo khoa",
    ngonNgu: "Tiếng Việt",
    moTa: "Cuốn sách giới thiệu về lập trình hướng đối tượng với các ví dụ thực tế",
    hinhAnh: "",
    location: "Kệ A-1",
    quantity: 5,
    available: true
  },
  {
    maTaiLieu: "TL002", 
    nhanDe: "Cơ sở dữ liệu",
    tacGia: "Trần Thị B",
    chuDe: "Công nghệ thông tin",
    noiXuatBan: "Nhà xuất bản Đại học",
    namXuatBan: 2022,
    dinhDang: "Sách giáo khoa",
    ngonNgu: "Tiếng Việt",
    moTa: "Tổng quan về các hệ thống cơ sở dữ liệu quan hệ và phân tán",
    hinhAnh: "",
    location: "Kệ A-2",
    quantity: 3,
    available: true
  },
  {
    maTaiLieu: "TL003",
    nhanDe: "Mạng máy tính",
    tacGia: "Lê Văn C",
    chuDe: "Mạng máy tính",
    noiXuatBan: "Nhà xuất bản Giao thông vận tải",
    namXuatBan: 2023,
    dinhDang: "Sách giáo khoa",
    ngonNgu: "Tiếng Việt",
    moTa: "Giới thiệu về các khái niệm cơ bản của mạng máy tính",
    hinhAnh: "",
    location: "Kệ B-1", 
    quantity: 4,
    available: true
  }
];

export const seedBooks = async () => {
  try {
    // Kiểm tra xem đã có dữ liệu chưa
    const existingBooks = await Book.find();
    
    if (existingBooks.length === 0) {
      // Thêm dữ liệu mẫu
      await Book.insertMany(sampleBooks);
      console.log(`Đã thêm ${sampleBooks.length} sách mẫu vào database`);
    } else {
      console.log(`Database đã có ${existingBooks.length} sách, không thêm mẫu`);
    }
  } catch (error) {
    console.error('Lỗi khi thêm dữ liệu mẫu:', error);
  }
};
