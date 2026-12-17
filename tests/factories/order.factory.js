const Order = require("../../src/models/orders.model");
const { SHIPPING_PRICE, TAX_PRICE } = require("../../src/utils/constants");
const { createUser, buildAddressPayload } = require("./user.factory");
const { createProduct } = require("./catalog.factory");

const createOrder = async (overrides = {}) => {
  // get new user or use provided user
  const user = overrides.user || (await createUser()).user._id;

  let cartItems = overrides.cartItems;
  if (!cartItems) {
    const product = await createProduct();
    cartItems = [
      {
        product: product._id,
        count: 1,
        color: product.availableColors[0],
        price: product.priceAfterDiscount || product.price,
      },
    ];
  }

  const address = buildAddressPayload();
  const shippingAddress = overrides.shippingAddress || {
    details: address.details,
    phone: address.phone,
    city: address.city,
    postalCode: address.postalCode,
  };

  const itemsSubtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.count,
    0,
  );
  const taxPrice = overrides.taxPrice ?? TAX_PRICE;
  const shippingPrice = overrides.shippingPrice ?? SHIPPING_PRICE;
  const totalOrderPrice =
    overrides.totalOrderPrice ?? itemsSubtotal + taxPrice + shippingPrice;

  return Order.create({
    user,
    cartItems,
    shippingAddress,
    taxPrice,
    shippingPrice,
    totalOrderPrice,
    paymentMethodType: overrides.paymentMethodType || "cash",
    isPaid: overrides.isPaid ?? false,
    isCancelled: overrides.isCancelled ?? false,
    isDelivered: overrides.isDelivered ?? false,
    ...(overrides.paidAt !== undefined && { paidAt: overrides.paidAt }),
    ...(overrides.cancelledAt !== undefined && {
      cancelledAt: overrides.cancelledAt,
    }),
    ...(overrides.deliveredAt !== undefined && {
      deliveredAt: overrides.deliveredAt,
    }),
  });
};

module.exports = {
  createOrder,
};
