const express = require("express");
const router = express.Router();

const {
  getAboutController,
  updateAboutController,
} = require("../controller/about.controller");

const validateMiddleware = require("../middlewares/validator");
const { updateAboutValidator } = require("../validators/about.validator");
const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");
const allowedToMiddleware = require("../middlewares/allowed.middleare");
const { ADMIN, MANAGER } = require("../utils/roles");

// ==========================

router
  .route("/")
  .get(getAboutController)
  .put(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateAboutValidator,
    validateMiddleware,
    updateAboutController
  );

module.exports = router;
