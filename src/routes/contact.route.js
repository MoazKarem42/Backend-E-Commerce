const express = require("express");
const router = express.Router();

const {
  createContactController,
  getAllContactsController,
  viewContactController,
  updateContactController,
  deleteContactController,
} = require("../controller/contact.controller");

const validateMiddleware = require("../middlewares/validator");
const {
  createContactValidator,
  updateContactValidator,
} = require("../validators/contact.validator");

const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");
const allowedToMiddleware = require("../middlewares/allowed.middleare");
const { ADMIN, MANAGER } = require("../utils/roles");

// ========================== ROOT CONTACT ROUTE

router
  .route("/")
  // Client sends message to support (public)
  .post(createContactValidator, validateMiddleware, createContactController)
  // Admin views all messages
  .get(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    getAllContactsController
  );

// ========================== SINGLE CONTACT MESSAGE ROUTE (Admin)

router
  .route("/:contact_id")
  .get(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    viewContactController
  )
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateContactValidator,
    validateMiddleware,
    updateContactController
  )
  .put(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateContactValidator,
    validateMiddleware,
    updateContactController
  )
  .delete(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    deleteContactController
  );

module.exports = router;
