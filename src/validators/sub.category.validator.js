const { body } = require("express-validator");
const mongoose = require("mongoose");

const createSubCategoryValidator = [
  body("name")
    .notEmpty()
    .withMessage("Name Is Required")
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters")
    .isLength({ max: 50 })
    .withMessage("Name must be less than 50 characters"),
  body("category")
    .notEmpty()
    .withMessage("Category Is Required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid Category Id"),
];

module.exports = { createSubCategoryValidator };
