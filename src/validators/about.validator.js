const { body } = require("express-validator");

const updateAboutValidator = [
  body("title").notEmpty().withMessage("Title Is Required"),
  body("content").notEmpty().withMessage("Content Is Required"),
];

module.exports = { updateAboutValidator };
