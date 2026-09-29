const { body } = require("express-validator");

const createFaqValidator = [
  body("question").notEmpty().withMessage("Question Is Required"),
  body("answer").notEmpty().withMessage("Answer Is Required"),
  body("order")
    .optional()
    .isInt()
    .withMessage("Order must be an integer"),
];

module.exports = { createFaqValidator };
