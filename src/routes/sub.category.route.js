const express = require("express");
const router = express.Router();

const {
  createSubCategoryController,
  getSubCategoriesController,
  viewSubCategoryController,
  deleteSubCategoryController,
  updateSubCategoryController,
} = require("../controller/sub.category.controller");

const validateMiddleware = require("../middlewares/validator");

const {
  createSubCategoryValidator,
} = require("../validators/sub.category.validator");

const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");

const allowedToMiddleware = require("../middlewares/allowed.middleare");
const { ADMIN, MANAGER } = require("../utils/roles");

//===========================

router
  .route("/")
  .post(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),

    createSubCategoryValidator,
    validateMiddleware,
    createSubCategoryController,
  )
  .get(getSubCategoriesController);

router
  .route("/:sub_category_id")
  .get(viewSubCategoryController)
  .delete(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    deleteSubCategoryController,
  )
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    updateSubCategoryController,
  );

module.exports = router;
