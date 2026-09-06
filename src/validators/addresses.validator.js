const { body } = require("express-validator");

const addAddressValidator = [
  body("alias")
    .notEmpty()
    .withMessage("Alias Is Required")
    .isLength({ min: 2 })
    .withMessage("Alias Must Be At Least 2 Characters"),
  body("details").notEmpty().withMessage("Details Are Required"),
  body("phone")
    .notEmpty()
    .withMessage("Phone Is Required")
    .matches(/^01[0125][0-9]{8}$/)
    .withMessage("Invalid Egyptian Phone Number"),
  body("city").notEmpty().withMessage("City Is Required"),
  body("postalCode")
    .optional()
    .isPostalCode("any")
    .withMessage("Invalid Postal Code"),
];

module.exports = { addAddressValidator };
