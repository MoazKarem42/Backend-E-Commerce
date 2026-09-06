const express = require("express");

const {
  registerValidator,
  loginValidator,
  forgetPasswordValidator,
  otpValidator,
  resetPasswordValidator,
} = require("../validators/auth.validator");

const {
  registerController,
  loginController,
  forgetPasswordController,
  otpController,
  resetPasswordController,
} = require("../controller/auth.controller");
const validateMiddleware = require("../middlewares/validator");


const router = express.Router();

router.route("/register").post(registerValidator, validateMiddleware, registerController);

router.route("/login").post(loginValidator, validateMiddleware, loginController);

router
  .route("/forget-password")
  .post(forgetPasswordValidator, validateMiddleware, forgetPasswordController);

router.route("/verify-otp").post(otpValidator, validateMiddleware, otpController);

router
  .route("/reset-password")
  .post(resetPasswordValidator, validateMiddleware, resetPasswordController);

module.exports = router;
