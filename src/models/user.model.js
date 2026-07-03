const db = require('../config/db');

const UserModel = {
  // Tìm user theo username
  findByUsername: async (username) => {
    return await db('users').where({ username }).first();
  },

  // Tạo user mới
  create: async (userData) => {
    return await db('users').insert(userData).returning('*');
  },

  // Cập nhật mật khẩu mới
  updatePassword: async (username, newPassword) => {
    return await db('users').where({ username }).update({ password: newPassword });
  }
};

module.exports = UserModel;