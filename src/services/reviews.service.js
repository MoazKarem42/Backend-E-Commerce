const { Types } = require("mongoose");

const Review = require("../models/reviews.model");
const Product = require("../models/products.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { DEFAULT_PAGINATION } = require("../utils/constants");
const updateProductRatings = require("../utils/update.product.rating");

//================== GET ALL REVIEWS SERVICE

const getAllReviewsService = async (req) => {
  const params = req.query;
  const limit = Number(params.limit) || DEFAULT_PAGINATION.limit;
  const page = Number(params.page) || DEFAULT_PAGINATION.page;
  const skip = (page - 1) * limit;

  const filter = {};

  if (params.product) {
    if (!Types.ObjectId.isValid(params.product)) {
      throw appError.createError(FAIL, "Invalid Product Id", 400);
    }
    filter.product = params.product;
  }

  const [totalReviews, reviews] = await Promise.all([
    Review.countDocuments(filter),
    Review.find(filter, { __v: false })
      .populate("user", "name")
      .limit(limit)
      .skip(skip),
  ]);

  const totalPages = Math.ceil(totalReviews / limit);

  return {
    reviews,
    pagination: {
      count: totalReviews,
      page,
      limit,
      totalPages,
    },
  };
};

//================= VIEW REVIEW SERVICE

const viewReviewService = async (req) => {
  const { review_id } = req.params;

  if (!Types.ObjectId.isValid(review_id)) {
    throw appError.createError(FAIL, "Invalid Review Id", 400);
  }

  const review = await Review.findById(review_id).populate("user", "name");

  if (!review) {
    throw appError.createError(FAIL, "Review Not Found", 404);
  }

  return review;
};

//================= CREATE REVIEW SERVICE

const createReviewService = async (req) => {
  const { review, rating, product } = req.body;
  const userId = req.user._id;

  if (!Types.ObjectId.isValid(product)) {
    throw appError.createError(FAIL, "Invalid Product Id", 400);
  }

  const productExists = await Product.findById(product);

  if (!productExists) {
    throw appError.createError(FAIL, "Product Not Found", 404);
  }

  const existingReview = await Review.findOne({ user: userId, product });

  if (existingReview) {
    throw appError.createError(FAIL, "You Already Reviewed This Product", 409);
  }

  const newReview = new Review({
    review,
    rating,
    product,
    user: userId,
  });

  await newReview.save();

  await updateProductRatings(product);

  const reviewData = newReview.toObject();
  delete reviewData.__v;

  return reviewData;
};

//================= UPDATE REVIEW SERVICE

const updateReviewService = async (req) => {
  const { review_id } = req.params;
  const userId = req.user._id;

  if (!Types.ObjectId.isValid(review_id)) {
    throw appError.createError(FAIL, "Invalid Review Id", 400);
  }

  const review = await Review.findById(review_id);

  if (!review) {
    throw appError.createError(FAIL, "Review Not Found", 404);
  }
console.log("Review User ID:", review.user.toString());
console.log("Request User ID:", userId?.toString());

if (!review.user.equals(userId)) {

    throw appError.createError(
      FAIL,
      "You Are Not Allowed To Update This Review",
      403,
    );
  }

  const { review: reviewText, rating } = req.body;

  if (reviewText !== undefined) {
    review.review = reviewText;
  }

  if (rating !== undefined) {
    review.rating = rating;
  }

  await review.save();

  await updateProductRatings(review.product);

  return review;
};

//================= DELETE REVIEW SERVICE

const deleteReviewService = async (req) => {
  const { review_id } = req.params;
  const userId = req.user._id;

  if (!Types.ObjectId.isValid(review_id)) {
    throw appError.createError(FAIL, "Invalid Review Id", 400);
  }

  const review = await Review.findById(review_id);

  if (!review) {
    throw appError.createError(FAIL, "Review Not Found", 404);
  }

if (review.user.toString() !== userId.toString()) {
    throw appError.createError(
      FAIL,
      "You Are Not Allowed To Update This Review",
      403,
    );
  }

  const productId = review.product;

  await Review.findByIdAndDelete(review_id);

  await updateProductRatings(productId);

  return { message: "Review Deleted Successfully" };
};

module.exports = {
  getAllReviewsService,
  viewReviewService,
  createReviewService,
  updateReviewService,
  deleteReviewService,
};
