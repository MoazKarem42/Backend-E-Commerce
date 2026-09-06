const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");

const {
  getAllReviewsService,
  viewReviewService,
  createReviewService,
  updateReviewService,
  deleteReviewService,
} = require("../services/reviews.service");

//================= ALL REVIEWS CONTROLLER

const getAllReviewsController = asyncErrorWrapper(async (req, res) => {
  const { reviews, pagination } = await getAllReviewsService(req);

  return res.json({
    status: SUCCESS,
    data: reviews,
    pagination,
  });
});

//================= VIEW REVIEW CONTROLLER

const viewReviewController = asyncErrorWrapper(async (req, res) => {
  const review = await viewReviewService(req);

  return res.json({ status: SUCCESS, data: review });
});

//================= CREATE REVIEW CONTROLLER

const createReviewController = asyncErrorWrapper(async (req, res) => {
  const review = await createReviewService(req);

  return res.status(201).json({ status: SUCCESS, data: review });
});

//================= UPDATE REVIEW CONTROLLER

const updateReviewController = asyncErrorWrapper(async (req, res) => {
  const review = await updateReviewService(req);

  return res.json({ status: SUCCESS, data: review });
});

//================= DELETE REVIEW CONTROLLER

const deleteReviewController = asyncErrorWrapper(async (req, res) => {
  const data = await deleteReviewService(req);

  return res.json({ status: SUCCESS, data });
});

module.exports = {
  getAllReviewsController,
  viewReviewController,
  createReviewController,
  updateReviewController,
  deleteReviewController,
};
