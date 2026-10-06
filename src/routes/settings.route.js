const express = require("express");
const router = express.Router();

const {
  getSettingsController,
  createSettingsController,
  updateSettingsController,
  deleteSettingsController,
} = require("../controller/settings.controller");

const validateMiddleware = require("../middlewares/validator");
const {
  createSettingsValidator,
  updateSettingsValidator,
} = require("../validators/settings.validator");

const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");
const allowedToMiddleware = require("../middlewares/allowed.middleare");
const { ADMIN, MANAGER } = require("../utils/roles");

// ========================== ROOT SETTINGS ROUTE

router
  .route("/")
  // Anyone can view store settings (public)
  .get(getSettingsController)
  // Admin creates or upserts settings
  .post(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    createSettingsValidator,
    validateMiddleware,
    createSettingsController
  )
  // Admin updates settings (PUT)
  .put(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateSettingsValidator,
    validateMiddleware,
    updateSettingsController
  )
  // Admin updates settings (PATCH)
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateSettingsValidator,
    validateMiddleware,
    updateSettingsController
  )
  // Admin deletes / resets settings to default
  .delete(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    deleteSettingsController
  );

module.exports = router;
