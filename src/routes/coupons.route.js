const express = require("express");
const router = express.Router();

const {
  createCouponController,
  getCouponsController,
  viewCouponController,
  deleteCouponController,
  updateCouponController,
} = require("../controller/coupons.controller");

const validateMiddleware = require("../middlewares/validator");

const { createCouponValidator } = require("../validators/coupons.validator");

const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");

const allowedToMiddleware = require("../middlewares/allowed.middleare");
const { ADMIN, MANAGER } = require("../utils/roles");

//===========================

router
  .route("/")
  .post(
    verifyTokenMiddleware,
    // allowedToMiddleware(ADMIN, MANAGER),
    createCouponValidator,
    validateMiddleware,
    createCouponController,
  )
  .get(getCouponsController);

router
  .route("/:coupon_id")
  .get(viewCouponController)
  .delete(
    verifyTokenMiddleware,
    // allowedToMiddleware(ADMIN, MANAGER),
    deleteCouponController,
  )
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateCouponController,
  );

module.exports = router;
