const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");

const {
  getMyCartService,
  addToCartService,
  updateCartItemQuantityService,
  removeCartItemService,
  clearCartService,
  applyCouponService,
  removeCouponService,
} = require("../services/carts.service");

//==========================

const getMyCartController = asyncErrorWrapper(async (req, res) => {
  const cart = await getMyCartService(req);
  return res.json({ status: SUCCESS, data: cart });
});

//==========================

const addToCartController = asyncErrorWrapper(async (req, res) => {
  const cart = await addToCartService(req);
  return res.status(201).json({ status: SUCCESS, data: cart });
});

//==========================

const updateCartItemQuantityController = asyncErrorWrapper(async (req, res) => {
  const cart = await updateCartItemQuantityService(req);
  return res.json({ status: SUCCESS, data: cart });
});

//==========================

const removeCartItemController = asyncErrorWrapper(async (req, res) => {
  const cart = await removeCartItemService(req);
  return res.json({ status: SUCCESS, data: cart });
});

//==========================

const clearCartController = asyncErrorWrapper(async (req, res) => {
  const data = await clearCartService(req);
  return res.json({ status: SUCCESS, data });
});

//==========================

const applyCouponController = asyncErrorWrapper(async (req, res) => {
  const cart = await applyCouponService(req);
  return res.json({ status: SUCCESS, data: cart });
});

//==========================

const removeCouponController = asyncErrorWrapper(async (req, res) => {
  const cart = await removeCouponService(req);
  return res.json({ status: SUCCESS, data: cart });
});

module.exports = {
  getMyCartController,
  addToCartController,
  updateCartItemQuantityController,
  removeCartItemController,
  clearCartController,
  applyCouponController,
  removeCouponController,
};
