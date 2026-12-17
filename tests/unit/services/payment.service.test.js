const axios = require("axios");
const { Types } = require("mongoose");
const Order = require("../../../src/models/orders.model");
const { PAYMOB_BASE_URL } = require("../../../src/utils/constants");
const {
  createPaymentLinkService,
  handlePaymobWebhookService,
} = require("../../../src/services/payment.service");
const {
  buildPaymobIntentionResponse,
  buildPaymobWebhookPayload,
} = require("../../fixtures/paymob.fixtures");
const { createMockReq } = require("../../helpers/mock.req.helper");

jest.mock("axios");
jest.mock("../../../src/models/orders.model");

describe("payment.service", () => {
  const orderId = new Types.ObjectId();

  describe("createPaymentLinkService", () => {
    it("throws 404 when order does not exist", async () => {
      Order.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue(null),
      });
      const req = createMockReq({ params: { order_id: orderId.toString() } });

      await expect(createPaymentLinkService(req)).rejects.toMatchObject({
        statusCode: 404,
        message: "Order Not Found",
      });
    });

    it("throws 400 when order is already paid", async () => {
      Order.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          _id: orderId,
          isPaid: true,
        }),
      });
      const req = createMockReq({ params: { order_id: orderId.toString() } });

      await expect(createPaymentLinkService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "This Order Is Already Paid",
      });
    });

    it("rounds order total to integer cents, posts to Paymob intention API, and returns checkout URL", async () => {
      Order.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          _id: orderId,
          isPaid: false,
          totalOrderPrice: 199.99,
          user: { name: "Ali", email: "ali@example.com", phone: "01012345678" },
        }),
      });
      axios.post.mockResolvedValue(buildPaymobIntentionResponse("cs_live_123"));

      const req = createMockReq({ params: { order_id: orderId.toString() } });

      const result = await createPaymentLinkService(req);

      expect(axios.post).toHaveBeenCalledWith(
        `${PAYMOB_BASE_URL}/v1/intention/`,
        expect.objectContaining({
          amount: 19999,
          currency: "EGP",
          extras: { order_id: orderId.toString() },
        }),
        expect.objectContaining({
          headers: { Authorization: `Token ${process.env.PAYMOB_SECRET_KEY}` },
        }),
      );
      expect(result.paymentUrl).toBe(
        `${PAYMOB_BASE_URL}/unifiedcheckout/?publicKey=${process.env.PAYMOB_PUBLIC_KEY}&clientSecret=cs_live_123`,
      );
    });

    it("wraps Paymob API rejection into 400 AppError", async () => {
      const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
      Order.findById.mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          _id: orderId,
          isPaid: false,
          totalOrderPrice: 100,
          user: { name: "Ali", email: "ali@example.com", phone: "01012345678" },
        }),
      });
      axios.post.mockRejectedValue({
        response: { data: { detail: "Invalid credentials" } },
      });

      const req = createMockReq({ params: { order_id: orderId.toString() } });

      await expect(createPaymentLinkService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: expect.stringContaining("Paymob Error:"),
      });
      logSpy.mockRestore();
    });
  });

  describe("handlePaymobWebhookService", () => {
    it("throws 400 when webhook payload is missing obj", async () => {
      const req = createMockReq({ body: {}, query: { hmac: "abc" } });

      await expect(handlePaymobWebhookService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "Invalid Webhook Payload",
      });
    });

    it("throws 401 when HMAC signature is tampered or invalid", async () => {
      const { body } = buildPaymobWebhookPayload({ orderId });
      const req = createMockReq({ body, query: { hmac: "tampered_hmac_value" } });

      await expect(handlePaymobWebhookService(req)).rejects.toMatchObject({
        statusCode: 401,
        message: "Invalid HMAC Signature",
      });
    });

    it("throws 400 when order_id is missing from webhook extra claims", async () => {
      const { body, hmac } = buildPaymobWebhookPayload({ orderId: undefined });
      const req = createMockReq({ body, query: { hmac } });

      await expect(handlePaymobWebhookService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "Order Id Missing In Webhook",
      });
    });

    it("marks order paid when HMAC is valid and transaction.success is true", async () => {
      const { body, hmac } = buildPaymobWebhookPayload({ orderId, success: true });
      const orderDoc = {
        _id: orderId,
        isPaid: false,
        save: jest.fn().mockResolvedValue(undefined),
      };
      Order.findById.mockResolvedValue(orderDoc);

      const req = createMockReq({ body, query: { hmac } });
      const res = await handlePaymobWebhookService(req);

      expect(orderDoc.isPaid).toBe(true);
      expect(orderDoc.paidAt).toBeDefined();
      expect(orderDoc.save).toHaveBeenCalledTimes(1);
      expect(res).toEqual({ message: "Webhook Processed Successfully" });
    });

    it("does not mark order paid when HMAC is valid but transaction.success is false", async () => {
      const { body, hmac } = buildPaymobWebhookPayload({ orderId, success: false });
      const orderDoc = {
        _id: orderId,
        isPaid: false,
        save: jest.fn(),
      };
      Order.findById.mockResolvedValue(orderDoc);

      const req = createMockReq({ body, query: { hmac } });
      const res = await handlePaymobWebhookService(req);

      expect(orderDoc.isPaid).toBe(false);
      expect(orderDoc.save).not.toHaveBeenCalled();
      expect(res).toEqual({ message: "Webhook Processed Successfully" });
    });
  });
});
