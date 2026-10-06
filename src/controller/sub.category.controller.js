const asyncErrorWrapper = require("../middlewares/error.middleware");
const { FAIL, SUCCESS } = require("../utils/http.status");

const {
  createSubCategoryService,
  viewSubCategoryService,
  getAllSubCategoriesService,
  updateSubCategoryService,
  deleteSubCategoryService,
} = require("../services/sub.category.service");

// ==========================

const getSubCategoriesController = asyncErrorWrapper(async (req, res) => {
  const { subCategories, pagination } = await getAllSubCategoriesService(req);

  return res.json({
    status: SUCCESS,
    data: subCategories,
    pagination,
  });
});

// ========================== VIEW SUB CATEGORY CONTROLLER

const viewSubCategoryController = asyncErrorWrapper(async (req, res) => {
  const subCategory = await viewSubCategoryService(req);

  return res.json({
    status: SUCCESS,
    data: subCategory,
  });
});

// ========================== CREATE SUB CATEGORY CONTROLLER

const createSubCategoryController = asyncErrorWrapper(async (req, res) => {
  const subCategory = await createSubCategoryService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: subCategory,
  });
});

// ========================== DELETE SUB CATEGORY CONTROLLER

const deleteSubCategoryController = asyncErrorWrapper(
  async (req, res, next) => {
    const data = await deleteSubCategoryService(req);

    return res.json({
      status: SUCCESS,
      data,
    });
  },
);

// ========================== UPDATE SUB CATEGORY CONTROLLER

const updateSubCategoryController = asyncErrorWrapper(
  async (req, res, next) => {
    const subCategory = await updateSubCategoryService(req);

    return res.json({
      status: SUCCESS,
      data: subCategory,
    });
  },
);

module.exports = {
  createSubCategoryController,
  getSubCategoriesController,
  viewSubCategoryController,
  deleteSubCategoryController,
  updateSubCategoryController,
};
