const { Types } = require("mongoose");
const Cart = require("../../../src/models/cart.model");
const Product = require("../../../src/models/products.model");
const Coupon = require("../../../src/models/coupon.model");
const { recalculateCartTotals, getOrCreateCart } = require("../../../src/helpers/cart");
const {
  addToCartService,
  updateCartItemQuantityService,
  applyCouponService,
  removeCouponService,
} = require("../../../src/services/carts.service");
const { createMockReq } = require("../../helpers/mock.req.helper");

jest.mock("../../../src/models/cart.model");
jest.mock("../../../src/models/products.model");
jest.mock("../../../src/models/coupon.model");
jest.mock("../../../src/helpers/cart");

describe("carts.service", () => {
  const userId = new Types.ObjectId();
  const productId = new Types.ObjectId().toString();

  describe("addToCartService", () => {
    it("throws 400 for invalid product ObjectId", async () => {
      const req = createMockReq({
        user: { _id: userId },
        body: { product: "not-an-id", quantity: 1 },
      });

      await expect(addToCartService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "Invalid Product Id",
      });
    });

    it("throws 400 when requested color is not in product availableColors", async () => {
      Product.findById.mockResolvedValue({
        _id: productId,
        quantity: 10,
        price: 500,
        availableColors: ["black"],
      });
      const req = createMockReq({
        user: { _id: userId },
        body: { product: productId, color: "red", quantity: 1 },
      });

      await expect(addToCartService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "This Color Is Not Available For This Product",
      });
    });

    it("throws 400 when requested quantity exceeds product stock", async () => {
      Product.findById.mockResolvedValue({
        _id: productId,
        quantity: 2,
        price: 500,
        availableColors: ["black"],
      });
      getOrCreateCart.mockResolvedValue({
        products: [],
        save: jest.fn(),
      });
      const req = createMockReq({
        user: { _id: userId },
        body: { product: productId, color: "black", quantity: 5 },
      });

      await expect(addToCartService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "Not Enough Stock Available",
      });
    });

    it("captures priceAfterDiscount when available and recalculates totals", async () => {
      Product.findById.mockResolvedValue({
        _id: productId,
        quantity: 10,
        price: 1000,
        priceAfterDiscount: 800,
        availableColors: ["black"],
      });
      const cart = {
        products: [],
        save: jest.fn().mockResolvedValue(undefined),
      };
      getOrCreateCart.mockResolvedValue(cart);
      recalculateCartTotals.mockResolvedValue(undefined);

      const req = createMockReq({
        user: { _id: userId },
        body: { product: productId, color: "black", quantity: 2 },
      });

      await addToCartService(req);

      expect(cart.products).toHaveLength(1);
      expect(cart.products[0]).toMatchObject({
        product: productId,
        color: "black",
        quantity: 2,
        price: 800,
      });
      expect(recalculateCartTotals).toHaveBeenCalledWith(cart);
      expect(cart.save).toHaveBeenCalledTimes(1);
    });
  });

  describe("updateCartItemQuantityService", () => {
    it("throws 400 when increasing quantity beyond stock", async () => {
      const item = { _id: "item-1", product: productId, quantity: 3 };
      const cart = {
        products: {
          id: jest.fn().mockReturnValue(item),
          pull: jest.fn(),
        },
        save: jest.fn(),
      };
      Cart.findOne.mockResolvedValue(cart);
      Product.findById.mockResolvedValue({ quantity: 3 });

      const req = createMockReq({
        user: { _id: userId },
        params: { item_id: "item-1" },
        body: { action: "increase" },
      });

      await expect(updateCartItemQuantityService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "Not Enough Stock Available",
      });
    });

    it("pulls item from cart when decreasing quantity from 1 to 0", async () => {
      const item = { _id: "item-1", product: productId, quantity: 1 };
      const cart = {
        products: {
          id: jest.fn().mockReturnValue(item),
          pull: jest.fn(),
        },
        save: jest.fn().mockResolvedValue(undefined),
      };
      Cart.findOne.mockResolvedValue(cart);
      Product.findById.mockResolvedValue({ quantity: 10 });
      recalculateCartTotals.mockResolvedValue(undefined);

      const req = createMockReq({
        user: { _id: userId },
        params: { item_id: "item-1" },
        body: { action: "decrease" },
      });

      await updateCartItemQuantityService(req);

      expect(cart.products.pull).toHaveBeenCalledWith("item-1");
      expect(recalculateCartTotals).toHaveBeenCalledWith(cart);
      expect(cart.save).toHaveBeenCalledTimes(1);
    });
  });

  describe("applyCouponService & removeCouponService", () => {
    it("throws 400 when coupon has expired", async () => {
      Coupon.findOne.mockResolvedValue({
        _id: "c1",
        name: "EXPIRED",
        expire: new Date(Date.now() - 5000),
      });

      const req = createMockReq({
        user: { _id: userId },
        body: { couponName: "expired" },
      });

      await expect(applyCouponService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "This Coupon Has Expired",
      });
    });

    it("throws 400 when removing coupon from cart with no coupon applied", async () => {
      Cart.findOne.mockResolvedValue({ coupon: undefined });

      const req = createMockReq({ user: { _id: userId } });

      await expect(removeCouponService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "No Coupon Applied To This Cart",
      });
    });
  });
});
