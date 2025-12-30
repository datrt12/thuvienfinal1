import mongoose from "mongoose";

const bookSchema = new mongoose.Schema({
 
  maTaiLieu: { type: String, required: true, unique: true, index: true },
  nhanDe: { type: String, required: true, index: true },
  tacGia: { type: String, required: true },
  chuDe: { type: String, index: true },
  noiXuatBan: { type: String },
  namXuatBan: { type: Number },
  dinhDang: { type: String },
  ngonNgu: { type: String, default: 'Tiếng Việt' },
  moTa: { type: String },
  hinhAnh: { type: String },
  location: { type: String, index: true },
  quantity: { type: Number, default: 1, min: 0 },
  available: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export const Book = mongoose.model("Book", bookSchema);
