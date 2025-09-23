// routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// Rutas
// routes/paymentRoutes.js
router.post("/start-payment", paymentController.startPayment);
router.post("/finish-payment", paymentController.finishPayment);
router.post("/start-offline-send", paymentController.startOfflineSend);
router.post("/start-offline-receive", paymentController.startOfflineReceive);

//router.get('/balance/:walletUrl', paymentController.getBalance);

module.exports = router;