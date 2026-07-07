const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');

const normalizeSecurityAnswer = (answer) => String(answer).trim().toLowerCase();

const toPositiveNumber = (value, defaultValue, maxValue) => {
  const number = Number(value);

  if (!Number.isInteger(number) || number < 1) {
    return defaultValue;
  }

  return maxValue ? Math.min(number, maxValue) : number;
};

const removeSensitiveUserFields = (user) => ({
  id: user.id,
  username: user.username,
  security_question: user.security_question,
  created_at: user.created_at,
  updated_at: user.updated_at
});

const buildUsersResponse = ({ users, page, limit, total }) => ({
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

const getUsernameFromToken = (authorizationHeader) => {
  const token = authorizationHeader?.replace('Bearer ', '');

  if (!token) {
    return 'ban';
  }

  return jwt.verify(token, process.env.JWT_SECRET || 'secret').username;
};

const verifyTokenIfProvided = (authorizationHeader) => {
  const token = authorizationHeader?.replace('Bearer ', '');

  if (token) {
    jwt.verify(token, process.env.JWT_SECRET || 'secret');
  }
};

const handleTokenError = (error, res) => {
  if (error.name === 'TokenExpiredError') {
    return res.status(401).json({
      message: 'Token da het han, vui long dang nhap lai',
      logout: true,
      confirmOk: true
    });
  }

  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      message: 'Token loi, vui long dang nhap lai',
      logout: true,
      confirmOk: true
    });
  }

  return null;
};

exports.getHomeData = async (req, res, next) => {
  try {
    const username = getUsernameFromToken(req.headers.authorization);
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
    verifyTokenIfProvided(req.headers.authorization);

    const page = toPositiveNumber(req.query.page, 1);
    const limit = toPositiveNumber(req.query.limit, 10, 100);
    const username = req.query.username?.trim();
    const securityAnswer = (
      req.query.security_answer ||
      req.query.answerSecurity ||
      req.query.securityAnswer ||
      req.query.answer_security ||
      req.query.answersercurity ||
      req.query.answerSercurity ||
      req.query.answersecurity ||
      req.query.answer
    )?.trim();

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

      return res.json(buildUsersResponse({
        users: paginatedUsers,
        page,
        limit,
        total
      }));
    }

    const { users, total } = await UserModel.findUsers({
      page,
      limit,
      username
    });

    res.json(buildUsersResponse({
      users,
      page,
      limit,
      total
    }));
  } catch (error) {
    const tokenErrorResponse = handleTokenError(error, res);
    if (tokenErrorResponse) return tokenErrorResponse;

    next(error);
  }
};

exports.deleteUserForHome = async (req, res, next) => {
  try {
    verifyTokenIfProvided(req.headers.authorization);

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
