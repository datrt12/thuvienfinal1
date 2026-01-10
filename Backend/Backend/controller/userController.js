import { User } from '../model/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

/* 📝 Đăng ký tài khoản - POST /api/users/register */
export const registerUser = async (request, reply) => {
  try {
    const { username, password, role = 'user', email, fullName, studentId } = request.body;
    const exist = await User.findOne({ username });
    if (exist) return reply.code(400).send({ message: 'Tên đăng nhập đã tồn tại' });

    const NO_HASH = process.env.NO_HASH === '1' || process.env.PASSWORD_HASH === 'off' || process.env.PASSWORD_HASH === 'false';
    let storedPassword = password;
    if (!NO_HASH) {
      storedPassword = await bcrypt.hash(password, 10);
    }
    const user = new User({ username, password: storedPassword, role, email, fullName, studentId });
    await user.save();
    return reply.code(201).send({ 
      message: 'Đăng ký thành công',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role
      }
    });
  } catch (err) {
    return reply.code(500).send({ message: err.message });
  }
};

/* 🔐 Đăng nhập - POST /api/users/login */
export const loginUser = async (request, reply) => {
  try {
    const { username, password } = request.body;
    const user = await User.findOne({ username });
    if (!user) return reply.code(404).send({ message: 'Không tìm thấy tài khoản' });
    const NO_HASH = process.env.NO_HASH === '1' || process.env.PASSWORD_HASH === 'off' || process.env.PASSWORD_HASH === 'false';
    // Support legacy plaintext + optional plaintext mode
    let stored = user.password;
    let valid = false;
    const isLikelyBcrypt = typeof stored === 'string' && stored.startsWith('$2');
    if (NO_HASH) {
      // Plaintext mode: prefer plain compare; if DB contains bcrypt hash, allow bcrypt compare for compatibility
      if (password === stored) {
        valid = true;
      } else if (isLikelyBcrypt) {
        valid = await bcrypt.compare(password, stored);
      }
    } else {
      // Hashed mode: handle both hashed and legacy plaintext (migrate)
      if (isLikelyBcrypt) {
        valid = await bcrypt.compare(password, stored);
      } else if (password === stored) {
        valid = true;
        // Migrate to bcrypt
        try {
          const newHash = await bcrypt.hash(password, 10);
          user.password = newHash;
          await user.save();
        } catch (mErr) {
          request.log.warn({ msg: 'Không thể migrate mật khẩu plaintext', error: mErr });
        }
      }
    }
    if (!valid) return reply.code(401).send({ message: 'Sai mật khẩu' });

    if (!process.env.JWT_SECRET || String(process.env.JWT_SECRET).trim() === '') {
      return reply.code(500).send({ message: 'JWT_SECRET chưa được cấu hình' });
    }
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    return reply.send({ message: 'Đăng nhập thành công', token });
  } catch (err) {
    return reply.code(500).send({ message: err.message });
  }
};

/* 📋 Lấy danh sách người dùng - GET /api/users */
export const getAllUsers = async (request, reply) => {
  try {
    const { search, role, status, sortBy = 'createdAt', order = '-1' } = request.query;
    
    // Xây dựng query tìm kiếm
    let query = {};
    
    // Tìm kiếm theo tên hoặc email
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Lọc theo vai trò
    if (role && role !== '') {
      query.role = role;
    }
    
    // Lọc theo trạng thái
    if (status && status !== '') {
      query.status = status;
    }
    
    // Sắp xếp
    const sortObj = {};
    sortObj[sortBy] = parseInt(order);
    
    const users = await User.find(query)
      .select('-password')
      .sort(sortObj);
    
    return reply.send({
      success: true,
      total: users.length,
      data: users
    });
  } catch (err) {
    return reply.code(500).send({ 
      success: false,
      message: "Lỗi khi lấy danh sách người dùng",
      error: err.message 
    });
  }
};

/* 👤 Lấy thông tin người dùng theo ID */
export const getUserById = async (request, reply) => {
  try {
    const user = await User.findById(request.params.id).select('-password');
    if (!user) {
      return reply.code(404).send({ 
        success: false,
        message: "Không tìm thấy người dùng" 
      });
    }
    return reply.send({ 
      success: true,
      data: user 
    });
  } catch (err) {
    return reply.code(500).send({ 
      success: false,
      message: "Lỗi khi lấy thông tin người dùng",
      error: err.message 
    });
  }
};

/* ✏️ Cập nhật thông tin người dùng */
export const updateUser = async (request, reply) => {
  try {
    const { id } = request.params;
    const updates = request.body;
    
    // Prevent updating sensitive fields
    delete updates._id;
    delete updates.password;
    delete updates.createdAt;
    
    // Update timestamp
    updates.updatedAt = new Date();
    
    const updatedUser = await User.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!updatedUser) {
      return reply.code(404).send({ 
        success: false,
        message: "Không tìm thấy người dùng để cập nhật" 
      });
    }
    
    return reply.send({ 
      success: true,
      message: "Cập nhật người dùng thành công",
      data: updatedUser 
    });
  } catch (err) {
    return reply.code(400).send({ 
      success: false,
      message: "Không thể cập nhật người dùng",
      error: err.message 
    });
  }
};

/* ❌ Xóa tài khoản - DELETE /api/users/:id */
export const deleteUser = async (request, reply) => {
  try {
    const deleted = await User.findByIdAndDelete(request.params.id);
    if (!deleted) {
      return reply.code(404).send({ 
        success: false,
        message: 'Không tìm thấy tài khoản' 
      });
    }
    return reply.send({ 
      success: true,
      message: "Đã xóa tài khoản thành công",
      data: deleted 
    });
  } catch (err) {
    return reply.code(500).send({ 
      success: false,
      message: "Lỗi khi xóa tài khoản",
      error: err.message 
    });
  }
};

/* 🔒 Vô hiệu hóa/kích hoạt tài khoản */
export const toggleUserStatus = async (request, reply) => {
  try {
    const { id } = request.params;
    const user = await User.findById(id);
    
    if (!user) {
      return reply.code(404).send({ 
        success: false,
        message: "Không tìm thấy người dùng" 
      });
    }
    
    user.status = user.status === 'active' ? 'inactive' : 'active';
    user.updatedAt = new Date();
    await user.save();
    
    return reply.send({ 
      success: true,
      message: `Tài khoản đã ${user.status === 'active' ? 'kích hoạt' : 'vô hiệu hóa'}`,
      data: user 
    });
  } catch (err) {
    return reply.code(500).send({ 
      success: false,
      message: "Lỗi khi cập nhật trạng thái tài khoản",
      error: err.message 
    });
  }
};
