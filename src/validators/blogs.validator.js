const { body } = require("express-validator");

const createBlogValidator = [
  body("title")
    .notEmpty()
    .withMessage("Title Is Required")
    .isLength({ min: 3 })
    .withMessage("Blog Title Must Be At Least 3 Characters")
    .isLength({ max: 150 })
    .withMessage("Blog Title Must Be Less Than 150 Characters"),

  body("description")
    .notEmpty()
    .withMessage("Description Is Required")
    .isLength({ min: 10 })
    .withMessage("Blog Description Must Be At Least 10 Characters"),

  body("category")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Category Must Be At Least 2 Characters")
    .isLength({ max: 50 })
    .withMessage("Category Must Be Less Than 50 Characters"),
];

const updateBlogValidator = [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 3 })
    .withMessage("Blog Title Must Be At Least 3 Characters")
    .isLength({ max: 150 })
    .withMessage("Blog Title Must Be Less Than 150 Characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ min: 10 })
    .withMessage("Blog Description Must Be At Least 10 Characters"),

  body("category")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Category Must Be At Least 2 Characters")
    .isLength({ max: 50 })
    .withMessage("Category Must Be Less Than 50 Characters"),
];

module.exports = { createBlogValidator, updateBlogValidator };
