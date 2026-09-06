const express = require("express");
const validateMiddleware = require("../middlewares/validator");
const {
  createProductController,
  getAllProductsController,
  viewProductController,
  updateProductController,
  deleteProductController,
} = require("../controller/products.controller");
const { createProductValidator } = require("../validators/products.validator");
const upload = require("../middlewares/upload.middleware");
const router = express.Router();

const { MANAGER, ADMIN } = require("../utils/roles");

const allowedToMiddleware = require("../middlewares/allowed.middleare");
const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");

//============================

router
  .route("/")
  .post(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    upload.fields([
      { name: "imageCover", maxCount: 1 },
      { name: "images", maxCount: 5 },
    ]),
    createProductValidator,
    validateMiddleware,
    createProductController,
  )
  .get(getAllProductsController);

router
  .route("/:product_id")
  .get(viewProductController)
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    upload.fields([
      { name: "imageCover", maxCount: 1 },
      { name: "images", maxCount: 5 },
    ]),
    updateProductController,
  )
  .delete(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    deleteProductController,
  );

module.exports = router;
