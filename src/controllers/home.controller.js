const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');
const {
  getSecurityAnswerFromQuery,
  normalizeSecurityAnswer,
  removeSensitiveUserFields,
  toPositiveNumber
} = require('../utils/home.util');

const getUsersForHome = async (req, res, next) => {
  try {
    const page = toPositiveNumber(req.query.page, 1);
    const limit = toPositiveNumber(req.query.limit, 10, 100);
    const username = req.query.username?.trim();
    const securityAnswer = getSecurityAnswerFromQuery(req.query);
    let users;
    let total;

    if (securityAnswer) {
      const usersForFilter = await UserModel.findUsersForSecurityAnswerFilter({
        username
      });
      const normalizedAnswer = normalizeSecurityAnswer(securityAnswer);
      const matchedUsers = [];

      for (const user of usersForFilter) {
        const isMatch = await bcrypt.compare(normalizedAnswer, user.security_answer);

        if (isMatch) {
          matchedUsers.push(removeSensitiveUserFields(user));
        }
      }

      total = matchedUsers.length;
      const start = (page - 1) * limit;
      users = matchedUsers.slice(start, start + limit);
    } else {
      const result = await UserModel.findUsers({
        page,
        limit,
        username
      });

      users = result.users;
      total = result.total;
    }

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
    next(error);
  }
};

exports.getHomeData = getUsersForHome;
exports.getUsersForHome = getUsersForHome;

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
    next(error);
  }
}; 
