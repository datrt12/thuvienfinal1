import { Student } from '../model/Student.js';

/* 📋 Lấy danh sách sinh viên với filter & search - GET /api/students */
export const getAllStudents = async (request, reply) => {
	try {
		const { search, class: className, status, sortBy = 'createdAt', order = '-1' } = request.query;
		
		// Xây dựng query tìm kiếm
		let query = {};
		
		// Tìm kiếm theo tên, email, hoặc rollNumber
		if (search) {
			query.$or = [
				{ name: { $regex: search, $options: 'i' } },
				{ email: { $regex: search, $options: 'i' } },
				{ rollNumber: { $regex: search, $options: 'i' } }
			];
		}
		
		// Lọc theo class
		if (className && className !== '') {
			query.class = className;
		}
		
		// Lọc theo status
		if (status && status !== '') {
			query.status = status;
		}
		
		// Sắp xếp
		const sortObj = {};
		sortObj[sortBy] = parseInt(order);
		
		const students = await Student.find(query).sort(sortObj);
		
		return reply.send({
			success: true,
			total: students.length,
			data: students
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Lỗi khi lấy danh sách sinh viên", 
			error: error.message 
		});
	}
};

/* 🔍 Lấy 1 sinh viên theo ID - GET /api/students/:id */
export const getStudentById = async (request, reply) => {
	try {
		const student = await Student.findById(request.params.id);
		if (!student) {
			return reply.code(404).send({ 
				success: false,
				message: "Không tìm thấy sinh viên" 
			});
		}
		return reply.send({ success: true, data: student });
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Lỗi khi lấy thông tin sinh viên", 
			error: error.message 
		});
	}
};

/* ➕ Thêm sinh viên - POST /api/students */
export const createStudent = async (request, reply) => {
	try {
		const { name, age, class: className, rollNumber, email } = request.body;
		
		// Validate required fields
		if (!name || !rollNumber) {
			return reply.code(400).send({ 
				success: false,
				message: "Thiếu các trường bắt buộc: name, rollNumber" 
			});
		}
		
		// Check if rollNumber already exists
		const existing = await Student.findOne({ rollNumber });
		if (existing) {
			return reply.code(400).send({ 
				success: false,
				message: "Mã số sinh viên đã tồn tại" 
			});
		}
		
		const newStudent = new Student({
			name,
			age,
			class: className,
			rollNumber,
			email,
			status: 'active'
		});
		
		await newStudent.save();
		
		return reply.code(201).send({
			success: true,
			message: "Thêm sinh viên thành công",
			data: newStudent
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Không thể thêm sinh viên", 
			error: error.message 
		});
	}
};

/* ✏️ Cập nhật thông tin sinh viên - PATCH /api/students/:id */
export const updateStudent = async (request, reply) => {
	try {
		const { id } = request.params;
		const updates = request.body;
		
		// Prevent updating sensitive fields
		delete updates._id;
		delete updates.rollNumber; // Cannot change rollNumber
		delete updates.createdAt;
		
		const updated = await Student.findByIdAndUpdate(
			id, 
			updates,
			{ new: true, runValidators: true }
		);
		
		if (!updated) {
			return reply.code(404).send({ 
				success: false,
				message: "Không tìm thấy sinh viên" 
			});
		}
		
		return reply.send({
			success: true,
			message: "Cập nhật sinh viên thành công",
			data: updated
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Không thể cập nhật sinh viên", 
			error: error.message 
		});
	}
};

/* 🔄 Toggle sinh viên status - PATCH /api/students/:id/toggle-status */
export const toggleStudentStatus = async (request, reply) => {
	try {
		const student = await Student.findById(request.params.id);
		if (!student) {
			return reply.code(404).send({ 
				success: false,
				message: "Không tìm thấy sinh viên" 
			});
		}
		
		student.status = student.status === 'active' ? 'inactive' : 'active';
		await student.save();
		
		return reply.send({
			success: true,
			message: `Sinh viên ${student.status === 'active' ? 'kích hoạt' : 'vô hiệu hoá'} thành công`,
			data: student
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Không thể cập nhật trạng thái sinh viên", 
			error: error.message 
		});
	}
};

/* 🗑️ Xóa sinh viên - DELETE /api/students/:id */
export const deleteStudent = async (request, reply) => {
	try {
		const deleted = await Student.findByIdAndDelete(request.params.id);
		if (!deleted) {
			return reply.code(404).send({ 
				success: false,
				message: "Không tìm thấy sinh viên để xóa" 
			});
		}
		
		return reply.send({ 
			success: true,
			message: "Đã xóa sinh viên thành công",
			data: deleted 
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Không thể xóa sinh viên", 
			error: error.message 
		});
	}
};

/* 📚 Lấy danh sách các lớp - GET /api/students/filter/classes */
export const getClasses = async (request, reply) => {
	try {
		const classes = await Student.distinct('class');
		return reply.send({ 
			success: true,
			data: classes.filter(c => c) 
		});
	} catch (error) {
		return reply.code(500).send({ 
			success: false,
			message: "Lỗi khi lấy danh sách lớp", 
		error: error.message 
	});
}
};