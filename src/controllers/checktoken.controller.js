const jwt = require('jsonwebtoken');

const getBearerToken = (authorizationHeader) => {
  return authorizationHeader?.startsWith('Bearer ')
    ? authorizationHeader.replace('Bearer ', '')
    : authorizationHeader;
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
