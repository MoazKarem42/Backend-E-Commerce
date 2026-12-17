const Cart = require("../../../src/models/cart.model");
const Coupon = require("../../../src/models/coupon.model");
const {
  recalculateCartTotals,
  getOrCreateCart,
} = require("../../../src/helpers/cart");

jest.mock("../../../src/models/cart.model");
jest.mock("../../../src/models/coupon.model");


//=============================================

describe("cart helpers", () => {

  
  describe("recalculateCartTotals", () => {
    it("calculates subtotal and matches totalPriceAfterDiscount when no coupon is applied", async () => {
      const cart = {
        products: [
          { price: 200, quantity: 2 },
          { price: 150, quantity: 1 },
        ],
        coupon: undefined,
      };

      await recalculateCartTotals(cart);

      expect(cart.totalCartPrice).toBe(550);
      expect(cart.totalPriceAfterDiscount).toBe(550);
      expect(Coupon.findById).not.toHaveBeenCalled();
    });

    it("applies percentage discount when valid non-expired coupon is attached", async () => {
      const cart = {
        products: [{ price: 400, quantity: 2 }],
        coupon: "coupon-id-1",
      };
      Coupon.findById.mockResolvedValue({
        _id: "coupon-id-1",
        discount: 12.5,
        expire: new Date(Date.now() + 60_000),
      });

      await recalculateCartTotals(cart);

      expect(cart.totalCartPrice).toBe(800);
      expect(cart.totalPriceAfterDiscount).toBe(700);
      expect(cart.coupon).toBe("coupon-id-1");
    });

    it("clears coupon and reverts discount when attached coupon has expired", async () => {
      const cart = {
        products: [{ price: 500, quantity: 1 }],
        coupon: "expired-coupon",
      };
      Coupon.findById.mockResolvedValue({
        _id: "expired-coupon",
        discount: 20,
        expire: new Date(Date.now() - 1000),
      });

      await recalculateCartTotals(cart);

      expect(cart.totalCartPrice).toBe(500);
      expect(cart.totalPriceAfterDiscount).toBe(500);
      expect(cart.coupon).toBeUndefined();
    });

    it("clears coupon and reverts discount when attached coupon was deleted", async () => {
      const cart = {
        products: [{ price: 300, quantity: 2 }],
        coupon: "deleted-coupon",
      };
      Coupon.findById.mockResolvedValue(null);

      await recalculateCartTotals(cart);

      expect(cart.totalCartPrice).toBe(600);
      expect(cart.totalPriceAfterDiscount).toBe(600);
      expect(cart.coupon).toBeUndefined();
    });

    it("sets totalPriceAfterDiscount to 0 for a 100% discount coupon", async () => {
      const cart = {
        products: [{ price: 250, quantity: 2 }],
        coupon: "free-coupon",
      };
      Coupon.findById.mockResolvedValue({
        _id: "free-coupon",
        discount: 100,
        expire: new Date(Date.now() + 60_000),
      });

      await recalculateCartTotals(cart);

      expect(cart.totalCartPrice).toBe(500);
      expect(cart.totalPriceAfterDiscount).toBe(0);
    });
  });

  describe("getOrCreateCart", () => {
    it("returns existing cart when found for user", async () => {
      const existingCart = { cartOwner: "user-1", products: [] };
      Cart.findOne.mockResolvedValue(existingCart);

      const result = await getOrCreateCart("user-1");

      expect(Cart.findOne).toHaveBeenCalledWith({ cartOwner: "user-1" });
      expect(result).toBe(existingCart);
    });

    it("instantiates a new empty cart when none exists for user", async () => {
      Cart.findOne.mockResolvedValue(null);

      const result = await getOrCreateCart("user-2");

      expect(Cart).toHaveBeenCalledWith({ cartOwner: "user-2", products: [] });
      expect(result).toBeDefined();
    });
  });
});
