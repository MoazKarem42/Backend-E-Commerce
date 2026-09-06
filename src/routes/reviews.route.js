const express = require("express");
const router = express.Router();

const {
  getAllReviewsController,
  viewReviewController,
  createReviewController,
  updateReviewController,
  deleteReviewController,
} = require("../controller/reviews.controller");

const validateMiddleware = require("../middlewares/validator");
const { createReviewValidator } = require("../validators/review.validator");
const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");

router
  .route("/")
  .post(
    verifyTokenMiddleware,
    createReviewValidator,
    validateMiddleware,
    createReviewController,
  )
  .get(getAllReviewsController);

router
  .route("/:review_id")
  .get(viewReviewController)
  .patch(verifyTokenMiddleware, updateReviewController)
  .delete(verifyTokenMiddleware, deleteReviewController);

module.exports = router;