const jwt = require('jsonwebtoken');

const getBearerToken = (authorizationHeader) => {
  return authorizationHeader?.startsWith('Bearer ')
    ? authorizationHeader.replace('Bearer ', '')
    : authorizationHeader;
};

const sendTokenInvalidResponse = (res, message) => {
  return res.status(401).json({
    message,
    logout: true,
    confirmOk: true,
    showWindowForm: true,
    redirectTo: '/login'
  });
};

exports.checkToken = (req, res) => {
  const token = getBearerToken(req.headers.authorization);

  if (!token) {
    return sendTokenInvalidResponse(res, 'Chua co token, vui long dang ky lai');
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
      return sendTokenInvalidResponse(res, 'Token da het han, vui long dang ky lai');
    }

    if (error.name === 'JsonWebTokenError') {
      return sendTokenInvalidResponse(res, 'Token loi, vui long dang ky lai');
    }

    return sendTokenInvalidResponse(res, 'Token khong hop le, vui long dang ky lai');
  }
};
