const jwt = require('jsonwebtoken');

const getBearerToken = (authorizationHeader) => {
  return authorizationHeader?.startsWith('Bearer ')
    ? authorizationHeader.replace('Bearer ', '')
    : authorizationHeader;
};

function sendTokenInvalidResponse(res, message) {
  return res.status(401).json({
    message,
    logout: true,
    confirmOk: true,
    showWindowForm: true,
    redirectTo: '/register'
  });
}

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
                                                                                                                                                                                                                          
    return sendTokenInvalidResponse(res, 'Token khong hop le, vui long dang ky lai');
  }
};
