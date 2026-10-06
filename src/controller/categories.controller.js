const asyncErrorWrapper = require("../middlewares/error.middleware");
const { FAIL, SUCCESS } = require("../utils/http.status");

const {
  createCategoryService,
  viewCategoryService,
  getAllCategoriesService,
  updateCategoryService,
  deleteCategoryService,
} = require("../services/categories.service");

// ==========================

const getCategoriesController = asyncErrorWrapper(async (req, res) => {
  const { categories, pagination } = await getAllCategoriesService(req);

  return res.json({
    status: SUCCESS,
    data: categories,
    pagination,
  });
});

// ========================== VIEW CATEGORY CONTROLLER

const viewCategoryController = asyncErrorWrapper(async (req, res) => {
  const category = await viewCategoryService(req);

  return res.json({
    status: SUCCESS,
    data: category,
  });
});

// ========================== CREATE CATEGORY CONTROLLER

const createCategoryController = asyncErrorWrapper(async (req, res) => {
  const category = await createCategoryService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: category,
  });
});

// ========================== DELETE CATEGORY CONTROLLER

const deleteCategoryController = asyncErrorWrapper(async (req, res, next) => {
  const data = await deleteCategoryService(req);

  return res.json({
    status: SUCCESS,
    data,
  });
});

// ========================== UPDATE CATEGORY CONTROLLER

const updateCategoryController = asyncErrorWrapper(async (req, res, next) => {
  const category = await updateCategoryService(req);

  return res.json({
    status: SUCCESS,
    data: category,
  });
});

module.exports = {
  createCategoryController,
  getCategoriesController,
  viewCategoryController,
  deleteCategoryController,
  updateCategoryController,
};
