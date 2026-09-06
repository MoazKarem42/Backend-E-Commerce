const express = require("express");
const router = express.Router();

const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");

const {
  createPaymentLinkController,
  paymobWebhookController,
} = require("../controller/payment.controller");

router
  .route("/orders/:order_id/pay")
  .post(verifyTokenMiddleware, createPaymentLinkController);

router.route("/webhooks/paymob").post(paymobWebhookController);

module.exports = router;
