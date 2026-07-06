const express = require('express');
const router = express.Router();
const userRoute = require('./user.route');
const homeRoute = require('./home.route');


router.use('/home', homeRoute);
router.use('/users', userRoute);

module.exports = router;
