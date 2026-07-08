const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');
const handleTokenError = require('../middlewares/token-error.middleware');
const {
  getSecurityAnswerFromQuery,
  normalizeSecurityAnswer,
  removeSensitiveUserFields,
  toPositiveNumber
} = require('../utils/home.util');

exports.getHomeData = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const username = token
      ? jwt.verify(token, process.env.JWT_SECRET || 'secret').username
      : 'ban';
    const page = toPositiveNumber(req.query.page, 1);
    const limit = toPositiveNumber(req.query.limit, 10, 100);
    const { users, total } = await UserModel.findUsers({ page, limit });

    res.json({
      message: 'Lay du lieu trang home thanh cong',
      data: {
        brand: 'Gradiator',
        title: 'Trang chu',
        username,
        greeting: `Xin chao ${username}, ban da dang nhap thanh cong.`,
        logoutText: 'Dang xuat',
        users,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    const tokenErrorResponse = handleTokenError(error, res);
    if (tokenErrorResponse) return tokenErrorResponse;

    next(error);
  }
};
exports.getUsersForHome = async (req, res, next) => {
  try {
    const page = toPositiveNumber(req.query.page, 1);
    const limit = toPositiveNumber(req.query.limit, 10, 100);
    const username = req.query.username?.trim();
    const securityAnswer = getSecurityAnswerFromQuery(req.query);
    if (securityAnswer) {
      const users = await UserModel.findUsersForSecurityAnswerFilter({
        username
      });
      const normalizedAnswer = normalizeSecurityAnswer(securityAnswer);
      const matchedUsers = [];

      for (const user of users) {
        const isMatch = await bcrypt.compare(normalizedAnswer, user.security_answer);

        if (isMatch) {
          matchedUsers.push(removeSensitiveUserFields(user));
        }
      }
      const total = matchedUsers.length;
      const start = (page - 1) * limit;
      const paginatedUsers = matchedUsers.slice(start, start + limit);
      return res.json({
        message: 'Lay danh sach user thanh cong',
        data: paginatedUsers,
        users: paginatedUsers,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    }
    const { users, total } = await UserModel.findUsers({
      page,
      limit,
      username
    });

    res.json({
      message: 'Lay danh sach user thanh cong',
      data: users,
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    const tokenErrorResponse = handleTokenError(error, res);
    if (tokenErrorResponse) return tokenErrorResponse;

    next(error);
  }
};

exports.deleteUserForHome = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: 'Id user khong hop le' });
    }

    const deletedCount = await UserModel.deleteById(id);

    if (!deletedCount) {
      return res.status(404).json({ message: 'Khong tim thay user de xoa' });
    }
    res.json({ message: 'Xoa user thanh cong' });
  } catch (error) {
    const tokenErrorResponse = handleTokenError(error, res);
    if (tokenErrorResponse) return tokenErrorResponse;
    next(error);
  }
}; 
