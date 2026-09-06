const { Types } = require("mongoose");

const Cart = require("../models/cart.model");
const Product = require("../models/products.model");
const Coupon = require("../models/coupon.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { recalculateCartTotals, getOrCreateCart } = require("../helpers/cart");

//================== GET MY CART SERVICE

const getMyCartService = async (req) => {
  const cart = await Cart.findOne({ cartOwner: req.user._id })
    .populate("products.product", "title imageCover price")
    .populate("cartOwner", "name email phone");

  if (!cart || cart.products.length === 0) {
    return {
      products: [],
      totalCartPrice: 0,
      totalPriceAfterDiscount: 0,
      message: "Cart Is Empty",
    };
  }

  return cart;
};

//================== ADD TO CART SERVICE

const addToCartService = async (req) => {
  const { product, color, quantity } = req.body;

  if (!Types.ObjectId.isValid(product)) {
    throw appError.createError(FAIL, "Invalid Product Id", 400);
  }

  const productExists = await Product.findById(product);

  if (!productExists) {
    throw appError.createError(FAIL, "Product Not Found", 404);
  }

  const requestedQty = Number(quantity) || 1;

  if (color && !productExists.availableColors.includes(color)) {
    throw appError.createError(
      FAIL,
      "This Color Is Not Available For This Product",
      400,
    );
  }

  const cart = await getOrCreateCart(req.user._id);

  const existingItem = cart.products.find(
    (item) =>
      item.product.toString() === product &&
      (item.color || null) === (color || null),
  );

  if (existingItem) {
    const newQty = existingItem.quantity + requestedQty;

    if (newQty > productExists.quantity) {
      throw appError.createError(FAIL, "Not Enough Stock Available", 400);
    }

    existingItem.quantity = newQty;
  } else {
    if (requestedQty > productExists.quantity) {
      throw appError.createError(FAIL, "Not Enough Stock Available", 400);
    }

    cart.products.push({
      product,
      color,
      quantity: requestedQty,
      price: productExists.priceAfterDiscount || productExists.price,
    });
  }

  await recalculateCartTotals(cart);
  await cart.save();

  return cart;
};

//================== UPDATE ITEM QUANTITY SERVICE

const updateCartItemQuantityService = async (req) => {
  const { item_id } = req.params;
  const { action } = req.body;

  const cart = await Cart.findOne({ cartOwner: req.user._id });

  if (!cart) {
    throw appError.createError(FAIL, "Cart Not Found", 404);
  }
  // find item by id instead of use find ( it return null if not found not throw error like find )
  const item = cart.products.id(item_id);

  if (!item) {
    throw appError.createError(FAIL, "Item Not Found In Cart", 404);
  }

  const productExists = await Product.findById(item.product);

  if (!productExists) {
    throw appError.createError(FAIL, "Product No Longer Exists", 404);
  }

  if (action === "increase") {
    if (item.quantity + 1 > productExists.quantity) {
      throw appError.createError(FAIL, "Not Enough Stock Available", 400);
    }
    item.quantity += 1;
  } else if (action === "decrease") {
    if (item.quantity - 1 <= 0) {
      cart.products.pull(item_id);
    } else {
      item.quantity -= 1;
    }
  } else {
    throw appError.createError(
      FAIL,
      "Action Must Be 'increase' or 'decrease'",
      400,
    );
  }

  await recalculateCartTotals(cart);
  await cart.save();

  return item;
};

//================== REMOVE ITEM SERVICE

const removeCartItemService = async (req) => {
  const { item_id } = req.params;

  const cart = await Cart.findOne({ cartOwner: req.user._id });

  if (!cart) {
    throw appError.createError(FAIL, "Cart Not Found", 404);
  }

  const item = cart.products.id(item_id);

  if (!item) {
    throw appError.createError(FAIL, "Item Not Found In Cart", 404);
  }

  cart.products.pull(item_id);

  await recalculateCartTotals(cart);
  await cart.save();

  return { message: "Item Deleted Successfully" };
};

//================== CLEAR CART SERVICE

const clearCartService = async (req) => {
  const cart = await Cart.findOne({ cartOwner: req.user._id });

  if (!cart) {
    throw appError.createError(FAIL, "Cart Not Found", 404);
  }

  cart.products = [];
  cart.coupon = undefined;
  cart.totalCartPrice = 0;
  cart.totalPriceAfterDiscount = 0;

  await cart.save();

  return { message: "Cart Cleared Successfully" };
};

//================== APPLY COUPON SERVICE

const applyCouponService = async (req) => {
  const { couponName } = req.body;

  const coupon = await Coupon.findOne({ name: couponName.toUpperCase() });

  if (!coupon) {
    throw appError.createError(FAIL, "Invalid Coupon", 400);
  }

  if (coupon.expire < new Date()) {
    throw appError.createError(FAIL, "This Coupon Has Expired", 400);
  }

  const cart = await Cart.findOne({ cartOwner: req.user._id });

  if (!cart) {
    throw appError.createError(FAIL, "Cart Not Found", 404);
  }

  if (cart.products.length === 0) {
    throw appError.createError(FAIL, "Cart Is Empty", 400);
  }

  cart.coupon = coupon._id;

  await recalculateCartTotals(cart);
  await cart.save();

  return cart;
};

//================== REMOVE COUPON SERVICE

const removeCouponService = async (req) => {
  const cart = await Cart.findOne({ cartOwner: req.user._id });

  if (!cart) {
    throw appError.createError(FAIL, "Cart Not Found", 404);
  }

  if (!cart.coupon) {
    throw appError.createError(FAIL, "No Coupon Applied To This Cart", 400);
  }

  cart.coupon = undefined;

  await recalculateCartTotals(cart);
  await cart.save();

  return { message: "Coupon Removed Successfully" };
};

module.exports = {
  getMyCartService,
  addToCartService,
  updateCartItemQuantityService,
  removeCartItemService,
  clearCartService,
  applyCouponService,
  removeCouponService,
};
