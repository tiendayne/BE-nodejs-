const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/user.model');
const {
  getSecurityAnswerFromQuery,
  normalizeSecurityAnswer,
  removeSensitiveUserFields,
  toPositiveNumber
} = require('../utils/home.util');

const getBearerToken = (authorizationHeader) => {
  if (!authorizationHeader) {
    return null;
  }
  if (!authorizationHeader.startsWith('Bearer ')) {
    return null;
  }
  return authorizationHeader.slice(7);
};

const sendTokenInvalidResponse = (res, message) => {
  return res.status(401).json({
    message,
    logout: true,
    confirmOk: true,
    showWindowForm: true,
    redirectTo: '/register'
  });
};

const handleTokenError = (error, res) => {
  const messageByErrorName = {
    TokenExpiredError: 'Token da het han, vui long dang ky lai',
    JsonWebTokenError: 'Token loi, vui long dang ky lai'
  };
  const message = messageByErrorName[error.name];

  if (!message) {
    return null;
  }

  return sendTokenInvalidResponse(res, message);
};

const verifyTokenForHome = (req, res) => {
  const token = getBearerToken(req.headers.authorization);

  if (!token) {
    sendTokenInvalidResponse(res, 'Chua co token, vui long dang ky lai');
    return false;
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    return true;
  } catch (error) {
    handleTokenError(error, res)
      || sendTokenInvalidResponse(res, 'Token khong hop le, vui long dang ky lai');
    return false;
  }
};

const getUsersForHome = async (req, res, next) => {
  try {
    if (!verifyTokenForHome(req, res)) {
      return;
    }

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
      const matchedUsers = []; // sercurityAnswer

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
    if (!verifyTokenForHome(req, res)) {
      return;
    }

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
