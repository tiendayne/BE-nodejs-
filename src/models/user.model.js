const db = require('../config/db');

const applyUserFilters = (query, filters = {}) => {
  const { username } = filters;

  if (username) {
    query.whereILike('username', `%${username}%`);
  }

  return query;
};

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
  },

  findUsers: async ({ page = 1, limit = 10, username } = {}) => {
    const offset = (page - 1) * limit;
    const filters = { username };
    const baseQuery = applyUserFilters(db('users'), filters);

    const [{ count }] = await baseQuery.clone().count({ count: 'id' });
    const users = await baseQuery
      .clone()
      .select('id', 'username', 'security_question', 'created_at', 'updated_at')
      .orderBy('id', 'desc')
      .limit(limit)
      .offset(offset);

    return {
      users,
      total: Number(count)
    };
  },

  findUsersForSecurityAnswerFilter: async ({ username } = {}) => {
    return await applyUserFilters(db('users'), { username })
      .select('id', 'username', 'security_question', 'security_answer', 'created_at', 'updated_at')
      .orderBy('id', 'desc');
  },

  deleteById: async (id) => {
    return await db('users').where({ id }).del();
  }
};

module.exports = UserModel;
