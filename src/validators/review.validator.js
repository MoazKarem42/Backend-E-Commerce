const { body } = require("express-validator");
const mongoose = require("mongoose");

const createReviewValidator = [
  body("review")
    .notEmpty()
    .withMessage("Review Is Required")
    .isLength({ min: 3 })
    .withMessage("Review Must Be More Than 3 Characters"),
  body("rating")
    .notEmpty()
    .withMessage("Rating Is Required")
    .isFloat({ min: 1, max: 5 })
    .withMessage("Rating Must Be Between 1 And 5"),
  body("product")
    .notEmpty()
    .withMessage("Product Is Required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid Product Id"),
];

module.exports = { createReviewValidator };
