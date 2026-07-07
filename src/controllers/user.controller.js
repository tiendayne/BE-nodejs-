const UserModel = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const normalizeSecurityAnswer = (answer) => String(answer).trim().toLowerCase();

const getBearerToken = (authorizationHeader) => {
  return authorizationHeader?.startsWith('Bearer ')
    ? authorizationHeader.replace('Bearer ', '')
    : authorizationHeader;
};

exports.register = async (req, res, next) => {
  try {
    const { username, password, security_question, security_answer } = req.body;

    if (!username || !password || !security_question || !security_answer) {
      return res.status(400).json({ message: 'Vui long nhap day du thong tin dang ky' });
    }
    const existingUser = await UserModel.findByUsername(username);
    if (existingUser) {
      return res.status(400).json({ message: 'Tai khoan da ton tai' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const hashedAnswer = await bcrypt.hash(normalizeSecurityAnswer(security_answer), 10);

    await UserModel.create({
      username,
      password: hashedPassword,
      security_question,
      security_answer: hashedAnswer
    });

    res.status(201).json({ message: 'Dang ky thanh cong!' });
  } catch (error) {
    next(error); // chuyển lỗi tới middleware để xử lý lỗi tập trung
  }
};

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Vui long nhap username va password' });
    }
    const user = await UserModel.findByUsername(username);
    if (!user) {
      return res.status(400).json({ message: 'Tai khoan khong dung' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Mat khau khong dung' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1h' }
    );

    res.json({ message: 'Dang nhap thanh cong', token });
  } catch (error) {
    next(error);
  }
};

exports.logout = (req, res) => {
  res.json({ removeToken: true });
};

exports.checkToken = (req, res) => {
  const token = getBearerToken(req.headers.authorization);

  if (!token) {
    return res.status(401).json({
      message: 'Chua co token, vui long dang nhap lai',
      logout: true,
      confirmOk: true,
      redirectTo: '/login'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');

    res.json({
      message: 'Token hop le',
      valid: true,
      user: {
        id: decoded.id,
        username: decoded.username
      }
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Token da het han, vui long dang nhap lai',
        logout: true,
        confirmOk: true,
        redirectTo: '/login'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        message: 'Token loi, vui long dang nhap lai',
        logout: true,
        confirmOk: true,
        redirectTo: '/login'
      });
    }

    return res.status(401).json({
      message: 'Token khong hop le, vui long dang nhap lai',
      logout: true,
      confirmOk: true,
      redirectTo: '/login'
    });
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const { username, security_answer, new_password } = req.body;
    if (!username || !security_answer || !new_password) {
      return res.status(400).json({ message: 'Vui long nhap day du thong tin de dat lai mat khau' });
    }
    const user = await UserModel.findByUsername(username);
    if (!user) {
      return res.status(404).json({ message: 'Khong tim thay tai khoan' });
    }
    const normalizedAnswer = normalizeSecurityAnswer(security_answer);
    const isAnswerCorrect = await bcrypt.compare(normalizedAnswer, user.security_answer);

    if (!isAnswerCorrect) {
      return res.status(400).json({ message: 'Cau tra loi bao mat sai' });
    }
    const hashedNewPassword = await bcrypt.hash(new_password, 10);
    await UserModel.updatePassword(username, hashedNewPassword);

    res.json({ message: 'Dat lai mat khau thanh cong!' });
  } catch (error) {
    next(error);
  }
};
