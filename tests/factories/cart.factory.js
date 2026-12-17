const Coupon = require("../../src/models/coupon.model");
const Cart = require("../../src/models/cart.model");
const { createUser } = require("./user.factory");
const { createProduct } = require("./catalog.factory");

let cartSeq = 0;

const nextSeq = () => {
  cartSeq += 1;
  return cartSeq;
};

const createCoupon = async (overrides = {}) => {
  const seq = nextSeq();
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return Coupon.create({
    name: `SAVE${seq}`,
    expire: futureDate,
    discount: 10,
    ...overrides,
  });
};

const createExpiredCoupon = (overrides = {}) =>
  createCoupon({
    expire: new Date(Date.now() - 24 * 60 * 60 * 1000),
    ...overrides,
  });

const createCart = async (overrides = {}) => {
  const cartOwner = overrides.cartOwner || (await createUser()).user._id;

  let products = overrides.products;
  if (!products) {
    const product = await createProduct();
    products = [
      {
        product: product._id,
        quantity: 2,
        price: product.priceAfterDiscount || product.price,
        color: product.availableColors[0],
      },
    ];
  }

  const totalCartPrice =
    overrides.totalCartPrice ??
    products.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const totalPriceAfterDiscount =
    overrides.totalPriceAfterDiscount ?? totalCartPrice;

  return Cart.create({
    cartOwner,
    products,
    totalCartPrice,
    totalPriceAfterDiscount,
    ...(overrides.coupon !== undefined && { coupon: overrides.coupon }),
  });
};

module.exports = {
  createCoupon,
  createExpiredCoupon,
  createCart,
};
