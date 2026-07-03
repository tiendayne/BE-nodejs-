const UserModel = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const normalizeSecurityAnswer = (answer) => String(answer).trim().toLowerCase();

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

    const hashedPassword = await giaibcrypt.hash(password, 10);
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
exports.logout = async ( req, res, next) => {
  try{
    return res.status(201).json({message: "dang xuat thanh cong"});
  } catch (error){
    next(error);
  }
};