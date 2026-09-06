const { body } = require("express-validator");
const { USER, ADMIN, MANAGER } = require("../utils/roles");

const updateUserRoleValidator = [
  body("role")
    .notEmpty()
    .withMessage("Role Is Required")
    .isIn([USER, ADMIN, MANAGER])
    .withMessage("Invalid Role"),
];

//================================

const updateUserValidator = [
  body("name")
    .optional()
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters")
    .isLength({ max: 20 })
    .withMessage("Name must be less than 20 characters"),
  body("email")
    .optional()
    .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)
    .withMessage("Invalid Email"),
  body("phone")
    .optional()
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian phone number"),
];

module.exports = { updateUserRoleValidator, updateUserValidator };
