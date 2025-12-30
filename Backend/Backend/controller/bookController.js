import { Book } from "../model/Book.js";

export const getAllBooks = async (request, reply) => {
	try {
		const { search, chuDe, location, sortBy = 'createdAt', order = '-1' } = request.query;
		
		// Xây dựng query tìm kiếm
		let query = {};
		
		// Tìm kiếm theo nhan đề, mã tài liệu, hoặc tác giả
		if (search) {
			query.$or = [
				{ nhanDe: { $regex: search, $options: 'i' } },
				{ maTaiLieu: { $regex: search, $options: 'i' } },
				{ tacGia: { $regex: search, $options: 'i' } }
			];
		}
		
		// Lọc theo chủ đề
		if (chuDe && chuDe !== '') {
			query.chuDe = chuDe;
		}
		
		// Lọc theo vị trí kệ
		if (location && location !== '') {
			query.location = { $regex: location, $options: 'i' };
		}
		
		// Sắp xếp
		const sortObj = {};
		sortObj[sortBy] = parseInt(order);
		
		const books = await Book.find(query).sort(sortObj);
		
		return reply.send({
			success: true,
			total: books.length,
			data: books
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Lỗi khi lấy danh sách sách", 
			error: error.message 
		});
	}
};

export const getBookById = async (request, reply) => {
	try {
		const book = await Book.findById(request.params.id);
		if (!book) {
			return reply.code(404).send({ 
				success: false,
				message: "Không tìm thấy sách" 
			});
		}
		return reply.send({ success: true, data: book });
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Lỗi khi lấy thông tin sách", 
			error: error.message 
		});
	}
};

export const createBook = async (request, reply) => {
	try {
		// Validate required fields
		const { maTaiLieu, nhanDe, tacGia, chuDe, noiXuatBan, namXuatBan, dinhDang, ngonNgu, moTa, hinhAnh, location, quantity } = request.body;
		
		if (!maTaiLieu || !nhanDe || !tacGia) {
			return reply.code(400).send({ 
				success: false,
				message: "Thiếu các trường bắt buộc: maTaiLieu, nhanDe, tacGia" 
			});
		}
		
		// Check if maTaiLieu already exists
		const existingBook = await Book.findOne({ maTaiLieu });
		if (existingBook) {
			return reply.code(400).send({ 
				success: false,
				message: "Mã tài liệu đã tồn tại" 
			});
		}
		
		const newBook = new Book({
			maTaiLieu,
			nhanDe,
			tacGia,
			chuDe: chuDe || '',
			noiXuatBan: noiXuatBan || '',
			namXuatBan: namXuatBan || null,
			dinhDang: dinhDang || 'Sách',
			ngonNgu: ngonNgu || 'Tiếng Việt',
			moTa: moTa || '',
			hinhAnh: hinhAnh || '',
			location: location || '',
			quantity: quantity || 1,
			available: true
		});
		
		const savedBook = await newBook.save();
		return reply.code(201).send({ 
			success: true,
			message: "Thêm sách thành công",
			data: savedBook 
		});
	} catch (error) {
		return reply.code(400).send({ 
			success: false,
			message: "Không thể thêm sách", 
			error: error.message 
		});
	}
};

export const updateBook = async (request, reply) => {
	try {
		const { id } = request.params;
		const updates = request.body;
		
		// Prevent updating sensitive fields
		delete updates._id;
		delete updates.createdAt;
		
		// Update timestamp
		updates.updatedAt = new Date();
		
		const updatedBook = await Book.findByIdAndUpdate(
			id,
			updates,
			{ new: true, runValidators: true }
		);
		
		if (!updatedBook) {
			return reply.code(404).send({ 
				success: false,
				message: "Không tìm thấy sách để cập nhật" 
			});
		}
		
		return reply.send({ 
			success: true,
			message: "Cập nhật sách thành công",
			data: updatedBook 
		});
	} catch (error) {
		return reply.code(400).send({ 
			success: false,
			message: "Không thể cập nhật sách", 
			error: error.message 
		});
	}
};

export const deleteBook = async (request, reply) => {
	try {
		const { id } = request.params;
		
		const deletedBook = await Book.findByIdAndDelete(id);
		if (!deletedBook) {
			return reply.code(404).send({ 
				success: false,
				message: "Không tìm thấy sách để xóa" 
			});
		}
		
		return reply.send({ 
			success: true,
			message: "Đã xóa sách thành công",
			data: deletedBook 
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Không thể xóa sách", 
			error: error.message 
		});
	}
};

// Lấy danh sách các chủ đề
export const getCategories = async (request, reply) => {
	try {
		const themes = await Book.distinct('chuDe');
		return reply.send({ 
			success: true,
			data: themes.filter(t => t) 
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Lỗi khi lấy danh sách chủ đề", 
			error: error.message 
		});
	}
};

// Lấy danh sách các vị trí kệ
export const getLocations = async (request, reply) => {
	try {
		const locations = await Book.distinct('location');
		return reply.send({ 
			success: true,
			data: locations.filter(l => l) 
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Lỗi khi lấy danh sách vị trí kệ", 
			error: error.message 
		});
	}
};