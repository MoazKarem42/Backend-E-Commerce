const express = require("express");
const router = express.Router();

const {
  getAboutController,
  getAboutByIdController,
  createAboutController,
  updateAboutController,
  updateAllAboutController,
  deleteAboutController,
} = require("../controller/about.controller");

const validateMiddleware = require("../middlewares/validator");
const {
  createAboutValidator,
  updateAboutValidator,
  updateAllAboutValidator,
} = require("../validators/about.validator");
const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");
const allowedToMiddleware = require("../middlewares/allowed.middleare");
const { ADMIN, MANAGER } = require("../utils/roles");

// ========================== ROOT ABOUT ROUTE

router
  .route("/")
  .get(getAboutController)
  .post(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    createAboutValidator,
    validateMiddleware,
    createAboutController
  )
  .put(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateAllAboutValidator,
    validateMiddleware,
    updateAllAboutController
  );

// ========================== SINGLE ABOUT DOCUMENT ROUTE

router
  .route("/:about_id")
  .get(getAboutByIdController)
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateAboutValidator,
    validateMiddleware,
    updateAboutController
  )
  .put(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateAboutValidator,
    validateMiddleware,
    updateAboutController
  )
  .delete(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    deleteAboutController
  );

module.exports = router;
