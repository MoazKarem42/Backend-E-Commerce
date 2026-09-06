const { body } = require("express-validator");
const mongoose = require("mongoose");

const createProductValidator = [
  body("title")
    .notEmpty()
    .withMessage("Title Is Required")
    .isLength({ min: 2 })
    .withMessage("Product Title Must Be At Least 2 Characters")
    .isLength({ max: 50 })
    .withMessage("Product Title Must Be Less Than 50 Characters"),

  body("description").optional().trim(),

  body("quantity")
    .notEmpty()
    .withMessage("Quantity Is Required")
    .isFloat({ min: 0 })
    .withMessage("Product Quantity Must Be Greater Than Or Equal To 0"),

  body("price")
    .notEmpty()
    .withMessage("Price Is Required")
    .isFloat({ min: 1 })
    .withMessage("Product Price Must Be Greater Than Or Equal To 1"),

  body("priceAfterDiscount")
    .optional()
    .isFloat({ min: 1 })
    .withMessage("Price After Discount Must Be Greater Than Or Equal To 1")
    .custom((value, { req }) => {
      if (Number(value) >= Number(req.body.price)) {
        throw new Error("Price After Discount Must Be Lower Than Price");
      }
      return true;
    }),

  body("availableColors")
    .optional()
    .isArray()
    .withMessage("Available Colors Must Be An Array"),

  body("availableColors.*")
    .optional()
    .isString()
    .withMessage("Each Color Must Be A String"),

  body("category")
    .notEmpty()
    .withMessage("Category Is Required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid Category Id"),

  body("subCategory")
    .notEmpty()
    .withMessage("Sub Category Is Required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid Sub Category Id"),

  body("brand")
    .notEmpty()
    .withMessage("Brand Is Required")
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage("Invalid Brand Id"),
];

module.exports = { createProductValidator };
