const express = require("express");
const router = express.Router();

const {
  createCategoryController,
  getCategoriesController,
  viewCategoryController,
  deleteCategoryController,
  updateCategoryController,
} = require("../controller/categories.controller");

const validateMiddleware = require("../middlewares/validator");

const {
  createCategoryValidator,
} = require("../validators/categories.validator");

const upload = require("../middlewares/upload.middleware");
const { MANAGER, ADMIN } = require("../utils/roles");

const allowedToMiddleware = require("../middlewares/allowed.middleare");
const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");

//==============================

router
  .route("/")
  .post(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    upload.single("image"),
    createCategoryValidator,
    validateMiddleware,
    createCategoryController,
  )
  .get(getCategoriesController);

router
  .route("/:category_id")
  .get(viewCategoryController)
  .delete(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    deleteCategoryController,
  )
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    upload.single("image"),
    updateCategoryController,
  );

module.exports = router;
