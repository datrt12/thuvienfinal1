import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, index: true },
  rollNumber: { type: String, required: true, unique: true, index: true },
  age: { type: Number },
  class: { type: String, index: true },
  email: { type: String, sparse: true, index: true },
  phone: { type: String },
  status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

studentSchema.index({ name: 'text', rollNumber: 'text', email: 'text' });

export const Student = mongoose.model("Student", studentSchema);
