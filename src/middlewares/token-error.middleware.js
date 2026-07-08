const handleTokenError = (error, res) => {
  const messageByErrorName = {
    TokenExpiredError: 'Token da het han, vui long dang nhap lai',
    JsonWebTokenError: 'Token loi, vui long dang nhap lai'
  };
  const message = messageByErrorName[error.name];

  if (!message) {
    return null;
  }

  return res.status(401).json({
    message,
    logout: true,
    confirmOk: true,
    redirectTo: '/login'
  });
};

module.exports = handleTokenError;
