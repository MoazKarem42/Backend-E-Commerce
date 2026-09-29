const { Types } = require("mongoose");
const Faq = require("../models/faqs.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");

//================ ALL FAQS SERVICE

const getAllFaqsService = async () => {
  const faqs = await Faq.find().sort({ order: 1 });
  return faqs;
};

//================ CREATE FAQ SERVICE

const createFaqService = async (req) => {
  const { question, answer, order } = req.body;

  const newFaq = new Faq({
    question,
    answer,
    order,
  });

  await newFaq.save();

  return newFaq;
};

//================ UPDATE FAQ SERVICE

const updateFaqService = async (req) => {
  const { faq_id } = req.params;

  if (!Types.ObjectId.isValid(faq_id)) {
    throw appError.createError(FAIL, "Invalid FAQ Id", 400);
  }

  const faq = await Faq.findById(faq_id);

  if (!faq) {
    throw appError.createError(FAIL, "FAQ Not Found", 404);
  }

  const { question, answer, order } = req.body;

  if (question !== undefined) {
    faq.question = question;
  }

  if (answer !== undefined) {
    faq.answer = answer;
  }

  if (order !== undefined) {
    faq.order = order;
  }

  await faq.save();

  return faq;
};

//================ DELETE FAQ SERVICE

const deleteFaqService = async (req) => {
  const { faq_id } = req.params;

  if (!Types.ObjectId.isValid(faq_id)) {
    throw appError.createError(FAIL, "Invalid FAQ Id", 400);
  }

  const faq = await Faq.findByIdAndDelete(faq_id);

  if (!faq) {
    throw appError.createError(FAIL, "FAQ Not Found", 404);
  }

  return { message: "FAQ Deleted Successfully" };
};

module.exports = {
  getAllFaqsService,
  createFaqService,
  updateFaqService,
  deleteFaqService,
};
