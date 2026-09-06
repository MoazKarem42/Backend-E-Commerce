const express = require("express");
const router = express.Router();

const {
  createBrandController,
  getBrandsController,
  viewBrandController,
  deleteBrandController,
  updateBrandController,
} = require("../controller/brands.controller");

const validateMiddleware = require("../middlewares/validator");

const { createBrandValidator } = require("../validators/brands.validator");

const upload = require("../middlewares/upload.middleware");
const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");

const allowedToMiddleware = require("../middlewares/allowed.middleare");
const { ADMIN, MANAGER } = require("../utils/roles");

//==============================

router
  .route("/")
  .post(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    upload.single("image"),
    createBrandValidator,
    validateMiddleware,
    createBrandController,
  )
  .get(getBrandsController);

router
  .route("/:brand_id")
  .get(viewBrandController)
  .delete(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    deleteBrandController,
  )
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    upload.single("image"),
    updateBrandController,
  );

module.exports = router;
