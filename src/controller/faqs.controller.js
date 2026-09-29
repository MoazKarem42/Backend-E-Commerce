const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");
const {
  getAllFaqsService,
  createFaqService,
  updateFaqService,
  deleteFaqService,
} = require("../services/faqs.service");

// ========================== GET ALL FAQS CONTROLLER

const getAllFaqsController = asyncErrorWrapper(async (req, res) => {
  const faqs = await getAllFaqsService();

  return res.json({
    status: SUCCESS,
    data: faqs,
  });
});

// ========================== CREATE FAQ CONTROLLER

const createFaqController = asyncErrorWrapper(async (req, res) => {
  const faq = await createFaqService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: faq,
  });
});

// ========================== UPDATE FAQ CONTROLLER

const updateFaqController = asyncErrorWrapper(async (req, res) => {
  const faq = await updateFaqService(req);

  return res.json({
    status: SUCCESS,
    data: faq,
  });
});

// ========================== DELETE FAQ CONTROLLER

const deleteFaqController = asyncErrorWrapper(async (req, res) => {
  const data = await deleteFaqService(req);

  return res.json({
    status: SUCCESS,
    data,
  });
});

module.exports = {
  getAllFaqsController,
  createFaqController,
  updateFaqController,
  deleteFaqController,
};
