import { BorrowBook } from "../model/BorrowBook.js";
import { Book } from "../model/Book.js";

export const getAllBorrows = async (request, reply) => {
	try {
		const borrows = await BorrowBook.find()
			.populate("bookId")
			.populate("userId")
			.populate("studentId");
		
		return reply.send({
			success: true,
			total: borrows.length,
			data: borrows
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Lỗi khi lấy danh sách phiếu mượn", 
			error: error.message 
		});
	}
};

// Lấy thống kê dashboard
export const getDashboardStats = async (request, reply) => {
	try {
		// Lấy tổng số sách
		const totalBooks = await Book.countDocuments();
		
		// Lấy số sách có sẵn (available > 0)
		const availableBooks = await Book.countDocuments({ available: true });
		
		// Lấy số phiếu mượn chưa trả
		const borrowedBooks = await BorrowBook.countDocuments({ returnDate: null });
		
		// Lấy số phiếu mượn quá hạn
		const now = new Date();
		const overdueBooks = await BorrowBook.countDocuments({
			returnDate: null,
			dueDate: { $lt: now }
		});
		
		return reply.send({
			success: true,
			data: {
				totalBooks,
				availableBooks,
				borrowedBooks,
				overdueBooks
			}
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Lỗi khi lấy thống kê dashboard", 
			error: error.message 
		});
	}
};

export const getBorrowById = async (request, reply) => {
	try {
		const borrow = await BorrowBook.findById(request.params.id)
			.populate("bookId")
			.populate("userId")
			.populate("studentId");
		if (!borrow) {
			return reply.code(404).send({ 
				success: false,
				message: "Không tìm thấy phiếu mượn" 
			});
		}
		return reply.send({ 
			success: true,
			data: borrow 
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Lỗi khi lấy phiếu mượn", 
			error: error.message 
		});
	}
};

export const createBorrow = async (request, reply) => {
	try {
		const { bookId, userId, studentId, dueDate } = request.body;

		const book = await Book.findById(bookId);
		if (!book) {
			return reply.code(404).send({ 
				success: false,
				message: "Không tìm thấy sách" 
			});
		}
		
		// Check nếu có sách còn trống
		if (!book.quantity || book.quantity <= 0) {
			return reply.code(400).send({ 
				success: false,
				message: "Sách này hiện hết hàng" 
			});
		}

		const borrowRecord = new BorrowBook({ bookId, userId, studentId, dueDate });
		const savedBorrow = await borrowRecord.save();

		// Giảm số lượng sách
		book.quantity = (book.quantity || 0) - 1;
		book.available = book.quantity > 0;
		await book.save();

		return reply.code(201).send({ 
			success: true,
			message: "Tạo phiếu mượn thành công",
			data: savedBorrow 
		});
	} catch (error) {
		return reply.code(400).send({ 
			success: false,
			message: "Không thể tạo phiếu mượn", 
			error: error.message 
		});
	}
};

export const returnBook = async (request, reply) => {
	try {
		const borrow = await BorrowBook.findById(request.params.id);
		if (!borrow) {
			return reply.code(404).send({ 
				success: false,
				message: "Không tìm thấy phiếu mượn" 
			});
		}

		if (borrow.returnDate) {
			return reply.code(400).send({ 
				success: false,
				message: "Phiếu mượn này đã được trả" 
			});
		}

		borrow.returnDate = new Date();
		await borrow.save();

		const book = await Book.findById(borrow.bookId);
		if (book) {
			// Cộng lại số lượng sách
			book.quantity = (book.quantity || 0) + 1;
			book.available = true;
			await book.save();
		}

		return reply.send({ 
			success: true,
			message: "Đã trả sách thành công", 
			data: borrow 
		});
	} catch (error) {
		return reply.code(400).send({ 
			success: false,
			message: "Không thể trả sách", 
			error: error.message 
		});
	}
};

export const deleteBorrow = async (request, reply) => {
	try {
		const deleted = await BorrowBook.findByIdAndDelete(request.params.id);
		if (!deleted) {
			return reply.code(404).send({ 
				success: false,
				message: "Không tìm thấy phiếu mượn để xóa" 
			});
		}
		return reply.send({ 
			success: true,
			message: "Đã xóa phiếu mượn thành công",
			data: deleted 
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Không thể xóa phiếu mượn", 
			error: error.message 
		});
	}
};