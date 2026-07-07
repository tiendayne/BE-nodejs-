const express = require('express');
const router = express.Router();
const homeController = require('../controllers/home.controller');

router.get('/', homeController.getHomeData);
router.get('/users', homeController.getUsersForHome);
router.delete('/users/:id', homeController.deleteUserForHome);

module.exports = router;
