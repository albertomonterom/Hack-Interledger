// routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// Rutas
router.post('/transfer', paymentController.initiatePayment);
//router.get('/balance/:walletUrl', paymentController.getBalance);

module.exports = router;