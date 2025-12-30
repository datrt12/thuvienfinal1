import mongoose from "mongoose";

const borrowBookSchema = new mongoose.Schema({
  bookId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Book", 
    required: [true, 'BookId không được để trống'] 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: [true, 'UserId không được để trống'] 
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    sparse: true
  },
  borrowDate: { 
    type: Date, 
    default: Date.now,
    required: [true, 'Ngày mượn không được để trống']
  },
  dueDate: {
    type: Date,
    validate: {
      validator: function(value) {
        // Nếu có dueDate, phải sau borrowDate
        if (!value) return true;
        // Convert to date for comparison
        const dueDateObj = new Date(value);
        const borrowDateObj = new Date(this.borrowDate);
        return dueDateObj >= borrowDateObj;
      },
      message: 'Hạn trả phải sau ngày mượn'
    }
  },
  returnDate: { 
    type: Date,
    validate: {
      validator: function(value) {
        // Nếu có returnDate, phải sau borrowDate
        if (!value) return true;
        const returnDateObj = new Date(value);
        const borrowDateObj = new Date(this.borrowDate);
        return returnDateObj >= borrowDateObj;
      },
      message: 'Ngày trả phải sau ngày mượn'
    }
  },
  status: {
    type: String,
    enum: {
      values: ['borrowed', 'returned'],
      message: 'Status không hợp lệ'
    },
    default: 'borrowed'
  }
});

export const BorrowBook = mongoose.model("BorrowBook", borrowBookSchema);
