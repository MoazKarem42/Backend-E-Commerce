const { body } = require("express-validator");

const createCouponValidator = [
  body("name")
    .notEmpty()
    .withMessage("Name Is Required")
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters")
    .isLength({ max: 50 })
    .withMessage("Name must be less than 50 characters"),
  body("expire")
    .notEmpty()
    .withMessage("Expire Date Is Required")
    .isISO8601()
    .withMessage("Expire must be a valid date")
    .custom((value) => new Date(value) > new Date())
    .withMessage("Expire date must be in the future"),
  body("discount")
    .notEmpty()
    .withMessage("Discount Is Required")
    .isFloat({ min: 0, max: 100 })
    .withMessage("Discount must be a number between 0 and 100"),
];

module.exports = { createCouponValidator };
