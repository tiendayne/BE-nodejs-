const jwt = require('jsonwebtoken');

exports.getHomeData = (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const username = token
      ? jwt.verify(token, process.env.JWT_SECRET || 'secret').username
      : 'ban';

    res.json({
      message: 'Lay du lieu trang home thanh cong',
      data: {
        brand: 'Gradiator',
        title: 'Trang chu',
        username,
        greeting: `Xin chao ${username}, ban da dang nhap thanh cong.`,
        logoutText: 'Dang xuat'
      }
    });
  } catch (error) {
    next(error);
  }
};
