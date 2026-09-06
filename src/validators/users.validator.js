const { body } = require("express-validator");

const updateUserInfoValidator = [
  body("name")
    .notEmpty()
    .withMessage("Name Is Required")
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters")
    .isLength({ max: 20 })
    .withMessage("Name must be less than 20 characters"),
  body("email")
    .notEmpty()
    .withMessage("Email Is Required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid Email"),
  body("phone")
    .notEmpty()
    .withMessage("Phone Is Required")
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),
];

//================= CHANGE PASSWORD VALIDATOR

const changePasswordValidator = [
  body("password")
    .notEmpty()
    .withMessage("Password Is Required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .isLength({ max: 20 })
    .withMessage("Password must be less than 20 characters"),

  body("newPassword")
    .notEmpty()
    .withMessage("New Password Is Required")
    .isLength({ min: 8 })
    .withMessage("New Password Must Be At Least 8 Characters")
    .isLength({ max: 20 })
    .withMessage("New Password Must Be Less Than 20 Characters")
    .custom((value, { req }) => {
      if (value === req.body.password) {
        throw new Error("New Password Must Be Different From Current Password");
      }
      return true;
    }),
];

module.exports = { updateUserInfoValidator, changePasswordValidator };
