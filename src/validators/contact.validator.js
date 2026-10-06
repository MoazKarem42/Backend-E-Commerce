const { body } = require("express-validator");

const createContactValidator = [
  body("name")
    .notEmpty()
    .withMessage("Name Is Required")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Name Must Be At Least 2 Characters")
    .isLength({ max: 100 })
    .withMessage("Name Must Be Less Than 100 Characters"),

  body("email")
    .notEmpty()
    .withMessage("Email Is Required")
    .isEmail()
    .withMessage("Please Provide A Valid Email Address")
    .normalizeEmail(),

  body("phone").optional().trim(),

  body("subject")
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage("Subject Must Be Less Than 150 Characters"),

  body("message")
    .notEmpty()
    .withMessage("Message Is Required")
    .trim()
    .isLength({ min: 5 })
    .withMessage("Message Must Be At Least 5 Characters"),
];

const updateContactValidator = [
  body("status")
    .optional()
    .isIn(["pending", "in-progress", "resolved"])
    .withMessage("Status must be one of: pending, in-progress, resolved"),

  body("isRead")
    .optional()
    .isBoolean()
    .withMessage("isRead must be a boolean value"),

  body("reply").optional().trim(),

  body("name")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Name Must Be At Least 2 Characters")
    .isLength({ max: 100 })
    .withMessage("Name Must Be Less Than 100 Characters"),

  body("email")
    .optional()
    .isEmail()
    .withMessage("Please Provide A Valid Email Address")
    .normalizeEmail(),

  body("phone").optional().trim(),

  body("subject")
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage("Subject Must Be Less Than 150 Characters"),

  body("message")
    .optional()
    .trim()
    .isLength({ min: 5 })
    .withMessage("Message Must Be At Least 5 Characters"),
];

module.exports = {
  createContactValidator,
  updateContactValidator,
};
