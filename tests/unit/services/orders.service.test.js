const { Types } = require("mongoose");
const Order = require("../../../src/models/orders.model");
const Cart = require("../../../src/models/cart.model");
const Product = require("../../../src/models/products.model");
const User = require("../../../src/models/users.model");
const { SHIPPING_PRICE, TAX_PRICE } = require("../../../src/utils/constants");
const { ADMIN, USER } = require("../../../src/utils/roles");
const {
  createOrderService,
  cancelOrderService,
  markOrderAsDeliveredService,
} = require("../../../src/services/orders.service");
const { createMockReq } = require("../../helpers/mock.req.helper");

jest.mock("../../../src/models/orders.model");
jest.mock("../../../src/models/cart.model");
jest.mock("../../../src/models/products.model");
jest.mock("../../../src/models/users.model");

describe("orders.service", () => {
  const userId = new Types.ObjectId();
  const productId = new Types.ObjectId();
  const addressId = new Types.ObjectId().toString();
  const orderId = new Types.ObjectId().toString();

  describe("createOrderService", () => {
    it("throws 400 when cart is empty", async () => {
      Cart.findOne.mockResolvedValue({ products: [] });
      const req = createMockReq({ user: { _id: userId }, body: { address_id: addressId } });

      await expect(createOrderService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "Your Cart Is Empty",
      });
    });

    it("throws 404 when shipping address is not found on user", async () => {
      Cart.findOne.mockResolvedValue({
        products: [{ product: productId, quantity: 1, price: 200 }],
      });
      User.findById.mockResolvedValue({
        addresses: { id: jest.fn().mockReturnValue(null) },
      });
      const req = createMockReq({ user: { _id: userId }, body: { address_id: addressId } });

      await expect(createOrderService(req)).rejects.toMatchObject({
        statusCode: 404,
        message: "Address Not Found",
      });
    });

    it("throws 400 when product stock is lower than cart quantity", async () => {
      Cart.findOne.mockResolvedValue({
        products: [{ product: productId, quantity: 5, price: 200 }],
      });
      User.findById.mockResolvedValue({
        addresses: {
          id: jest.fn().mockReturnValue({
            details: "St 1",
            phone: "01012345678",
            city: "Cairo",
            postalCode: "11511",
          }),
        },
      });
      Product.findById.mockResolvedValue({ title: "Headphones", quantity: 2 });

      const req = createMockReq({ user: { _id: userId }, body: { address_id: addressId } });

      await expect(createOrderService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "Not Enough Stock For Headphones",
      });
    });

    it("preserves 0 subtotal for 100%-discount coupon (charges shipping + tax only), updates stock, and clears cart", async () => {
      const cart = {
        products: [{ product: productId, quantity: 2, price: 300, color: "black" }],
        totalCartPrice: 600,
        totalPriceAfterDiscount: 0,
        coupon: "coupon-100",
        save: jest.fn().mockResolvedValue(undefined),
      };
      Cart.findOne.mockResolvedValue(cart);
      User.findById.mockResolvedValue({
        addresses: {
          id: jest.fn().mockReturnValue({
            details: "10 Nile St",
            phone: "01012345678",
            city: "Cairo",
            postalCode: "11511",
          }),
        },
      });
      Product.findById.mockResolvedValue({ _id: productId, title: "Phone", quantity: 10 });
      Product.findByIdAndUpdate.mockResolvedValue({});

      const saveOrder = jest.fn().mockResolvedValue(undefined);
      Order.mockImplementation((data) => ({ ...data, save: saveOrder }));

      const req = createMockReq({ user: { _id: userId }, body: { address_id: addressId } });

      const created = await createOrderService(req);

      expect(created.totalOrderPrice).toBe(0 + SHIPPING_PRICE + TAX_PRICE);
      expect(saveOrder).toHaveBeenCalledTimes(1);
      expect(Product.findByIdAndUpdate).toHaveBeenCalledWith(productId, {
        $inc: { quantity: -2, sold: 2 },
      });
      expect(cart.products).toEqual([]);
      expect(cart.coupon).toBeUndefined();
      expect(cart.totalCartPrice).toBe(0);
      expect(cart.totalPriceAfterDiscount).toBe(0);
      expect(cart.save).toHaveBeenCalledTimes(1);
    });
  });

  describe("cancelOrderService", () => {
    it("throws 403 when non-owner regular user tries to cancel another user's order", async () => {
      Order.findById.mockResolvedValue({
        _id: orderId,
        user: new Types.ObjectId(),
        isCancelled: false,
        isDelivered: false,
      });

      const req = createMockReq({
        params: { order_id: orderId },
        user: { _id: userId, role: USER },
      });

      await expect(cancelOrderService(req)).rejects.toMatchObject({
        statusCode: 403,
        message: "You Are Not Allowed To Cancel This Order",
      });
    });

    it("throws 400 when regular user tries to cancel an already delivered order", async () => {
      Order.findById.mockResolvedValue({
        _id: orderId,
        user: userId,
        isCancelled: false,
        isDelivered: true,
      });

      const req = createMockReq({
        params: { order_id: orderId },
        user: { _id: userId, role: USER },
      });

      await expect(cancelOrderService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "You Cannot Cancel A Delivered Order",
      });
    });

    it("allows admin to cancel a delivered order and restores product stock/sold", async () => {
      const orderDoc = {
        _id: orderId,
        user: new Types.ObjectId(),
        isCancelled: false,
        isDelivered: true,
        cartItems: [{ product: productId, count: 3 }],
        save: jest.fn().mockResolvedValue(undefined),
      };
      Order.findById.mockResolvedValue(orderDoc);
      Product.findByIdAndUpdate.mockResolvedValue({});

      const req = createMockReq({
        params: { order_id: orderId },
        user: { _id: userId, role: ADMIN },
      });

      const res = await cancelOrderService(req);

      expect(Product.findByIdAndUpdate).toHaveBeenCalledWith(productId, {
        $inc: { quantity: 3, sold: -3 },
      });
      expect(orderDoc.isCancelled).toBe(true);
      expect(orderDoc.cancelledAt).toBeDefined();
      expect(orderDoc.save).toHaveBeenCalledTimes(1);
      expect(res).toEqual({ message: "Order Cancelled Successfully" });
    });
  });

  describe("markOrderAsDeliveredService", () => {
    it("throws 400 when attempting to deliver a cancelled order", async () => {
      Order.findById.mockResolvedValue({ _id: orderId, isCancelled: true });

      const req = createMockReq({ params: { order_id: orderId } });

      await expect(markOrderAsDeliveredService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "Cannot Deliver A Cancelled Order",
      });
    });

    it("marks cash order as both delivered and paid", async () => {
      const orderDoc = {
        _id: orderId,
        isCancelled: false,
        isDelivered: false,
        isPaid: false,
        paymentMethodType: "cash",
        save: jest.fn().mockResolvedValue(undefined),
      };
      Order.findById.mockResolvedValue(orderDoc);

      const req = createMockReq({ params: { order_id: orderId } });

      const result = await markOrderAsDeliveredService(req);

      expect(result.isDelivered).toBe(true);
      expect(result.deliveredAt).toBeDefined();
      expect(result.isPaid).toBe(true);
      expect(result.paidAt).toBeDefined();
      expect(orderDoc.save).toHaveBeenCalledTimes(1);
    });
  });
});
