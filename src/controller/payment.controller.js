const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");

const {
  createPaymentLinkService,
  handlePaymobWebhookService,
} = require("../services/payment.service");

//================== CREATE PAYMENT LINK CONTROLLER

const createPaymentLinkController = asyncErrorWrapper(async (req, res) => {
  const data = await createPaymentLinkService(req);

  return res.json({ status: SUCCESS, data });
});

//================== WEBHOOK CONTROLLER

const paymobWebhookController = asyncErrorWrapper(async (req, res) => {
  console.log("========== PAYMOB WEBHOOK RECEIVED ==========");
  console.log(JSON.stringify(req.body, null, 2));
  console.log("query params:", req.query);
  console.log("==============================================");

  const data = await handlePaymobWebhookService(req);

  return res.status(200).json({ status: SUCCESS, data });
});

module.exports = {
  createPaymentLinkController,
  paymobWebhookController,
};
