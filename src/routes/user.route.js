const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const homeController = require('../controllers/home.controller');

router.post('/register', userController.register);
router.post('/login', userController.login);
router.post('/logout', userController.logout);
router.post('/forgot-password', userController.forgotPassword);
router.get('/check-token', userController.checkToken);
router.get('/', homeController.getUsersForHome);
router.delete('/:id', homeController.deleteUserForHome);

module.exports = router;
