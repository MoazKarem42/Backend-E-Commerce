const express = require("express");
const router = express.Router();

const {
  getAllFaqsController,
  createFaqController,
  updateFaqController,
  deleteFaqController,
} = require("../controller/faqs.controller");

const validateMiddleware = require("../middlewares/validator");
const { createFaqValidator } = require("../validators/faqs.validator");
const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");
const allowedToMiddleware = require("../middlewares/allowed.middleare");
const { ADMIN, MANAGER } = require("../utils/roles");

// ==========================

router
  .route("/")
  .get(getAllFaqsController)
  .post(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    createFaqValidator,
    validateMiddleware,
    createFaqController
  );

router
  .route("/:faq_id")
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateFaqController
  )
  .delete(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    deleteFaqController
  );

module.exports = router;
