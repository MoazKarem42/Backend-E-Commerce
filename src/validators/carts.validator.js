const { body } = require("express-validator");
const mongoose = require("mongoose");

const addToCartValidator = [
  body("product")
    .notEmpty()
    .withMessage("Product Is Required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid Product Id"),
  body("quantity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Quantity Must Be At Least 1"),
  body("color").optional().isString(),
];

//==============================

const updateQuantityValidator = [
  body("action")
    .notEmpty()
    .withMessage("Action Is Required")
    .isIn(["increase", "decrease"])
    .withMessage("Action Must Be 'increase' or 'decrease'"),
];

//==============================

const applyCouponValidator = [
  body("couponName").notEmpty().withMessage("Coupon Name Is Required"),
];

module.exports = {
  addToCartValidator,
  updateQuantityValidator,
  applyCouponValidator,
};
