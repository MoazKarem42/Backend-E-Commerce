const axios = require("axios");
const crypto = require("crypto");

const Order = require("../models/orders.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");

const { PAYMOB_BASE_URL } = require("../utils/constants");

//================== STEP 1: CREATE PAYMENT LINK

const createPaymentLinkService = async (req) => {
  const { order_id } = req.params;

  const order = await Order.findById(order_id).populate(
    "user",
    "name email phone",
  );

  if (!order) {
    throw appError.createError(FAIL, "Order Not Found", 404);
  }

  if (order.isPaid) {
    throw appError.createError(FAIL, "This Order Is Already Paid", 400);
  }

  let response;

  try {
    response = await axios.post(
      `${PAYMOB_BASE_URL}/v1/intention/`,
      {
        amount: Math.round(order.totalOrderPrice * 100),
        currency: "EGP",
        payment_methods: [5890021],
        items: [],
        billing_data: {
          first_name: order.user.name || "Customer",
          last_name: "N/A",
          email: order.user.email,
          phone_number: order.user.phone,
          country: "EG",
        },
        extras: {
          order_id: order._id.toString(),
        },
      },
      {
        headers: {
          Authorization: `Token ${process.env.PAYMOB_SECRET_KEY}`,
        },
      },
    );
  } catch (err) {
    console.log("========== PAYMOB ERROR ==========");
    console.log(JSON.stringify(err.response?.data, null, 2));
    console.log("===================================");

    throw appError.createError(
      FAIL,
      `Paymob Error: ${JSON.stringify(err.response?.data)}`,
      400,
    );
  }

  const clientSecret = response.data.client_secret;

  const paymentUrl = `${PAYMOB_BASE_URL}/unifiedcheckout/?publicKey=${process.env.PAYMOB_PUBLIC_KEY}&clientSecret=${clientSecret}`;

  return { paymentUrl };
};

//================== STEP 2: VERIFY WEBHOOK AND UPDATE ORDER

const handlePaymobWebhookService = async (req) => {
  const transaction = req.body.obj;

  if (!transaction) {
    throw appError.createError(FAIL, "Invalid Webhook Payload", 400);
  }

  // Hmac signature confirmation
  const isValid = verifyHmac(req.query.hmac, transaction);

  if (!isValid) {
    throw appError.createError(FAIL, "Invalid HMAC Signature", 401);
  }

  // order that sent in link creation step
  const orderId = transaction.order.id
    ? transaction.payment_key_claims?.extra?.order_id
    : null;

  if (!orderId) {
    throw appError.createError(FAIL, "Order Id Missing In Webhook", 400);
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw appError.createError(FAIL, "Order Not Found", 404);
  }

  // update order status
  if (transaction.success === true) {
    order.isPaid = true;
    order.paidAt = Date.now();
    await order.save();
  }

  return { message: "Webhook Processed Successfully" };
};

//================== HELPER: VERIFY HMAC

const verifyHmac = (receivedHmac, transaction) => {
  const orderedFields = [
    transaction.amount_cents,
    transaction.created_at,
    transaction.currency,
    transaction.error_occured,
    transaction.has_parent_transaction,
    transaction.id,
    transaction.integration_id,
    transaction.is_3d_secure,
    transaction.is_auth,
    transaction.is_capture,
    transaction.is_refunded,
    transaction.is_standalone_payment,
    transaction.is_voided,
    transaction.order.id,
    transaction.owner,
    transaction.pending,
    transaction.source_data.pan,
    transaction.source_data.sub_type,
    transaction.source_data.type,
    transaction.success,
  ];

  const concatenatedString = orderedFields.join("");

  const calculatedHmac = crypto
    .createHmac("sha512", process.env.PAYMOB_HMAC_SECRET)
    .update(concatenatedString)
    .digest("hex");

  return calculatedHmac === receivedHmac;
};

module.exports = {
  createPaymentLinkService,
  handlePaymobWebhookService,
};
