const slugify = require("slugify");
const { validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");

const asyncErrorWrapper = require("../middlewares/error.middleware");
const User = require("../models/users.model");

const appError = require("../utils/app.error");
const generateToken = require("../utils/generate.token");
const { FAIL, SUCCESS } = require("../utils/http.status");
const generateOTP = require("../utils/generate.otp");

const { sendOTPEmail } = require("../services/email.service");
const {
  registerService,
  loginService,
  forgotPasswordService,
  verifyOtpService,
  resetPasswordService,
} = require("../services/auth.service");

// ==========================

const registerController = asyncErrorWrapper(async (req, res, next) => {
  const user = await registerService(req.body);

  return res.status(201).json({
    status: SUCCESS,
    data: user,
  });
});

//================== LOGIN CONTROLLER

const loginController = asyncErrorWrapper(async (req, res, next) => {
  const user = await loginService(req.body);

  return res.status(200).json({
    status: SUCCESS,
    data: user,
  });
});

//================== FORGET PASSWORD CONTROLLER

const forgetPasswordController = asyncErrorWrapper(async (req, res, next) => {
  const data = await forgotPasswordService(req.body);

  return res.status(200).json({
    status: SUCCESS,
    data,
  });
});

//================== OTP CONTROLLER

const otpController = asyncErrorWrapper(async (req, res) => {
  const data = await verifyOtpService(req.body);

  return res.status(200).json({
    status: SUCCESS,
    data,
  });
});

//================== RESET password  CONTROLLER

const resetPasswordController = asyncErrorWrapper(async (req, res) => {
  const data = await resetPasswordService(req.body);

  return res.status(200).json({
    status: SUCCESS,
    data,
  });
});

module.exports = {
  registerController,
  loginController,
  forgetPasswordController,
  otpController,
  resetPasswordController,
};
