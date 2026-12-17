const crypto = require("crypto");

const signPaymobTransaction = (
  transaction,
  secret = process.env.PAYMOB_HMAC_SECRET,
) => {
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

  return crypto
    .createHmac("sha512", secret)
    .update(orderedFields.join(""))
    .digest("hex");
};

const buildPaymobIntentionResponse = (clientSecret = "test_client_secret_123") => ({
  data: {
    id: "pi_test_123",
    client_secret: clientSecret,
  },
});

const buildPaymobWebhookPayload = ({
  orderId,
  amountCents = 105000,
  success = true,
  overrides = {},
} = {}) => {
  const transaction = {
    amount_cents: amountCents,
    created_at: "2026-12-16T12:00:00.000000",
    currency: "EGP",
    error_occured: false,
    has_parent_transaction: false,
    id: 987654321,
    integration_id: 5890021,
    is_3d_secure: true,
    is_auth: false,
    is_capture: false,
    is_refunded: false,
    is_standalone_payment: true,
    is_voided: false,
    order: { id: 123456789 },
    owner: 42,
    pending: false,
    source_data: {
      pan: "2346",
      sub_type: "MasterCard",
      type: "card",
    },
    success,
    payment_key_claims: {
      extra: {
        order_id: orderId ? orderId.toString() : undefined,
      },
    },
    ...overrides,
  };

  const hmac = signPaymobTransaction(transaction);

  return {
    body: { obj: transaction },
    hmac,
  };
};

module.exports = {
  signPaymobTransaction,
  buildPaymobIntentionResponse,
  buildPaymobWebhookPayload,
};
