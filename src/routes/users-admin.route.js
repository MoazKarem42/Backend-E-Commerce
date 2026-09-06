const express = require("express");
const router = express.Router();

const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");
const allowedToMiddleware = require("../middlewares/allowed.middleare");
const validateMiddleware = require("../middlewares/validator");
const { ADMIN, MANAGER } = require("../utils/roles");

const {
  getAllUsers,
  deleteUser,
  updateUserRole,
  viewUser,
  updateUser,
} = require("../controller/users-admin.controller");

const {
  updateUserRoleValidator,
  updateUserValidator,
} = require("../validators/user-admin.validator");

//================================

router
  .route("/")
  .get(verifyTokenMiddleware, allowedToMiddleware(ADMIN, MANAGER), getAllUsers);

router
  .route("/:user_id")
  .get(verifyTokenMiddleware, allowedToMiddleware(ADMIN, MANAGER), viewUser)
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateUserValidator,
    validateMiddleware,
    updateUser,
  )
  .delete(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    deleteUser,
  );

router
  .route("/:user_id/role")
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateUserRoleValidator,
    validateMiddleware,
    updateUserRole,
  );

module.exports = router;
