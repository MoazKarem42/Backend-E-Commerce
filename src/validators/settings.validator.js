const { body } = require("express-validator");

const createSettingsValidator = [
  body("email")
    .notEmpty()
    .withMessage("Email Is Required")
    .isEmail()
    .withMessage("Please Provide A Valid Email Address")
    .normalizeEmail(),

  body("phone")
    .notEmpty()
    .withMessage("Phone Is Required")
    .trim(),

  body("address")
    .notEmpty()
    .withMessage("Address Is Required")
    .trim(),

  body("storeDays")
    .notEmpty()
    .withMessage("Store Days Are Required")
    .trim(),

  body("workingHours")
    .notEmpty()
    .withMessage("Working Hours Are Required")
    .trim(),
];

const updateSettingsValidator = [
  body("email")
    .optional()
    .isEmail()
    .withMessage("Please Provide A Valid Email Address")
    .normalizeEmail(),

  body("phone").optional().trim(),

  body("address").optional().trim(),

  body("storeDays").optional().trim(),

  body("workingHours").optional().trim(),
];

module.exports = {
  createSettingsValidator,
  updateSettingsValidator,
};
