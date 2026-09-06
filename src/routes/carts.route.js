const express = require("express");
const router = express.Router();

const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");
const validateMiddleware = require("../middlewares/validator");

const {
  getMyCartController,
  addToCartController,
  updateCartItemQuantityController,
  removeCartItemController,
  clearCartController,
  applyCouponController,
  removeCouponController,
} = require("../controller/cart.controller");

const {
  addToCartValidator,
  updateQuantityValidator,
  applyCouponValidator,
} = require("../validators/carts.validator");

// Must user be logged in to use any route in the cart
router.use(verifyTokenMiddleware);

//=====================================

router
  .route("/")
  .get(getMyCartController)
  .post(addToCartValidator, validateMiddleware, addToCartController)
  .delete(clearCartController);

router
  .route("/items/:item_id")
  .patch(
    updateQuantityValidator,
    validateMiddleware,
    updateCartItemQuantityController,
  )
  .delete(removeCartItemController);

router
  .route("/coupon")
  .post(applyCouponValidator, validateMiddleware, applyCouponController)
  .delete(removeCouponController);

module.exports = router;
