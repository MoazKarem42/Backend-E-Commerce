const { Types } = require("mongoose");

const Order = require("../models/orders.model");
const Cart = require("../models/cart.model");
const Product = require("../models/products.model");
const User = require("../models/users.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { DEFAULT_PAGINATION } = require("../utils/constants");

const { SHIPPING_PRICE, TAX_PRICE } = require("../utils/constants");
const { ADMIN, MANAGER } = require("../utils/roles");

//================== CREATE ORDER (CHECKOUT) SERVICE

const createOrderService = async (req) => {
  const { address_id } = req.body;

  const cart = await Cart.findOne({ cartOwner: req.user._id });

  if (!cart || cart.products.length === 0) {
    throw appError.createError(FAIL, "Your Cart Is Empty", 400);
  }

  const user = await User.findById(req.user._id);
  // git address id to confirm it's exist
  const shippingAddress = user.addresses.id(address_id);

  if (!shippingAddress) {
    throw appError.createError(FAIL, "Address Not Found", 404);
  }

  for (const item of cart.products) {
    const product = await Product.findById(item.product);

    if (!product) {
      throw appError.createError(
        FAIL,
        "One Of The Products No Longer Exists",
        404,
      );
    }

    if (item.quantity > product.quantity) {
      throw appError.createError(
        FAIL,
        `Not Enough Stock For ${product.title}`,
        400,
      );
    }
  }

  const totalOrderPrice =
    (cart.totalPriceAfterDiscount ?? cart.totalCartPrice) +
    SHIPPING_PRICE +
    TAX_PRICE;

  const newOrder = new Order({
    user: req.user._id,
    cartItems: cart.products.map((item) => ({
      product: item.product,
      count: item.quantity,
      color: item.color,
      price: item.price,
    })),
    shippingAddress: {
      details: shippingAddress.details,
      phone: shippingAddress.phone,
      city: shippingAddress.city,
      postalCode: shippingAddress.postalCode,
    },
    taxPrice: TAX_PRICE,
    shippingPrice: SHIPPING_PRICE,
    totalOrderPrice,
    paymentMethodType: "cash",
  });

  await newOrder.save();

  // reduce product quantity for the stock
  for (const item of cart.products) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { quantity: -item.quantity, sold: item.quantity },
    });
  }

  // make cart empty after order creation
  cart.products = [];
  cart.coupon = undefined;
  cart.totalCartPrice = 0;
  cart.totalPriceAfterDiscount = 0;
  await cart.save();

  return newOrder;
};

//================== GET MY ORDERS SERVICE

const getMyOrdersService = async (req) => {
  const params = req.query;
  const limit = Number(params.limit) || DEFAULT_PAGINATION.limit;
  const page = Number(params.page) || DEFAULT_PAGINATION.page;
  const skip = (page - 1) * limit;

  const filter = { user: req.user._id };

  const [count, orders] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter)
      .populate("cartItems.product", "title imageCover")
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 }),
  ]);

  return {
    orders,
    pagination: {
      count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

//================== VIEW ORDER SERVICE (user or admin)

const viewOrderService = async (req) => {
  const { order_id } = req.params;

  if (!Types.ObjectId.isValid(order_id)) {
    throw appError.createError(FAIL, "Invalid Order Id", 400);
  }

  const order = await Order.findById(order_id).populate(
    "cartItems.product",
    "title imageCover",
  );

  if (!order) {
    throw appError.createError(FAIL, "Order Not Found", 404);
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  const isAdmin = [ADMIN, MANAGER].includes(req.user.role);

  if (!isOwner && !isAdmin) {
    throw appError.createError(
      FAIL,
      "You Are Not Allowed To View This Order",
      403,
    );
  }

  return order;
};

//================== CANCEL ORDER SERVICE (user or admin)

const cancelOrderService = async (req) => {
  const { order_id } = req.params;

  if (!Types.ObjectId.isValid(order_id)) {
    throw appError.createError(FAIL, "Invalid Order Id", 400);
  }

  const order = await Order.findById(order_id);

  if (!order) {
    throw appError.createError(FAIL, "Order Not Found", 404);
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  const isAdmin = ["admin", "manager"].includes(req.user.role);

  if (!isOwner && !isAdmin) {
    throw appError.createError(
      FAIL,
      "You Are Not Allowed To Cancel This Order",
      403,
    );
  }

  if (order.isCancelled) {
    throw appError.createError(FAIL, "Order Is Already Cancelled", 400);
  }

  // USER : can cancel if not delivered
  //ADMIN : can cancel at any time
  if (!isAdmin && order.isDelivered) {
    throw appError.createError(
      FAIL,
      "You Cannot Cancel A Delivered Order",
      400,
    );
  }

  // return stock and sold status to same it before order creation
  for (const item of order.cartItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { quantity: item.count, sold: -item.count },
    });
  }

  order.isCancelled = true;
  order.cancelledAt = Date.now();

  await order.save();

  return { message: "Order Cancelled Successfully" };
};

//================== GET ALL ORDERS SERVICE (admin)

const getAllOrdersService = async (req) => {
  const params = req.query;
  const limit = Number(params.limit) || DEFAULT_PAGINATION.limit;
  const page = Number(params.page) || DEFAULT_PAGINATION.page;
  const skip = (page - 1) * limit;

  const filter = {};

  if (params.isDelivered !== undefined) {
    filter.isDelivered = params.isDelivered === "true";
  }

  if (params.isPaid !== undefined) {
    filter.isPaid = params.isPaid === "true";
  }

  if (params.isCancelled !== undefined) {
    filter.isCancelled = params.isCancelled === "true";
  }

  const [count, orders] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter)
      .populate("user", "name email")
      .populate("cartItems.product", "title imageCover")
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 }),
  ]);

  return {
    orders,
    pagination: {
      count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    },
  };
};

//================== MARK ORDER AS DELIVERED SERVICE (admin)

const markOrderAsDeliveredService = async (req) => {
  const { order_id } = req.params;

  if (!Types.ObjectId.isValid(order_id)) {
    throw appError.createError(FAIL, "Invalid Order Id", 400);
  }

  const order = await Order.findById(order_id);

  if (!order) {
    throw appError.createError(FAIL, "Order Not Found", 404);
  }

  if (order.isCancelled) {
    throw appError.createError(FAIL, "Cannot Deliver A Cancelled Order", 400);
  }

  order.isDelivered = true;
  order.deliveredAt = Date.now();

  if (order.paymentMethodType === "cash") {
    order.isPaid = true;
    order.paidAt = Date.now();
  }

  await order.save();

  return order;
};

module.exports = {
  createOrderService,
  getMyOrdersService,
  viewOrderService,
  cancelOrderService,
  getAllOrdersService,
  markOrderAsDeliveredService,
};
