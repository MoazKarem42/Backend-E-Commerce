const { body } = require("express-validator");

const registerValidator = [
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
  body("password")
    .notEmpty()
    .withMessage("Password Is Required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .isLength({ max: 20 })
    .withMessage("Password must be less than 20 characters"),
];

//================== LOGIN VALIDATOR

const loginValidator = [
  body("email")
    .notEmpty()
    .withMessage("Email Is Required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid Email"),
  body("password")
    .notEmpty()
    .withMessage("Password Is Required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .isLength({ max: 20 })
    .withMessage("Password must be less than 20 characters"),
];

//================== FORGET PASSWORD VALIDATOR

const forgetPasswordValidator = [
  body("email")
    .notEmpty()
    .withMessage("Email Is Required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid Email"),
];
//================== OTP VALIDATOR

const otpValidator = [
  body("email")
    .notEmpty()
    .withMessage("Email Is Required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid Email"),
  body("otp").notEmpty().withMessage("Otp Is Required"),
];

//================== RESET VALIDATOR

const resetPasswordValidator = [
  body("email")
    .notEmpty()
    .withMessage("Email Is Required")
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid Email"),
  body("password")
    .notEmpty()
    .withMessage("Password Is Required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .isLength({ max: 20 })
    .withMessage("Password must be less than 20 characters"),
];

module.exports = {
  registerValidator,
  loginValidator,
  forgetPasswordValidator,
  otpValidator,
  resetPasswordValidator,
};
