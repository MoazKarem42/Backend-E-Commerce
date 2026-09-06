const { body } = require("express-validator");

const createCategoryValidator = [
  body("name")
    .notEmpty()
    .withMessage("Name Is Required")
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters")
    .isLength({ max: 50 })
    .withMessage("Name must be less than 50 characters"),
];

module.exports = { createCategoryValidator };
