const express = require("express");
const {
  getMyProfileController,
  updateProfileInfoController,
  changePasswordController,
  deleteAccountController,
} = require("../controller/users.controller");

const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");

const {
  updateUserInfoValidator,
  changePasswordValidator,
} = require("../validators/users.validator");
const router = express.Router();

const upload = require("../middlewares/upload.middleware");

//==============

router.route("/me").get(verifyTokenMiddleware, getMyProfileController);

router
  .route("/update_info")
  .patch(
    verifyTokenMiddleware,
    upload.single("profileImg"),
    updateUserInfoValidator,
    updateProfileInfoController,
  );

router
  .route("/change_password")
  .patch(
    verifyTokenMiddleware,
    changePasswordValidator,
    changePasswordController,
  );

router
  .route("/delete_account")
  .delete(verifyTokenMiddleware, deleteAccountController);

module.exports = router;
