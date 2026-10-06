const { default: mongoose } = require("mongoose");
const SubCategory = require("../models/sub.category.model");
const Category = require("../models/categories.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { DEFAULT_PAGINATION } = require("../utils/constants");
const slugify = require("slugify");

//================ ALL SUB CATEGORIES SERVICE

const getAllSubCategoriesService = async (req) => {
  const params = req.query;
  const search = params.search;
  const limit = Number(params.limit) || DEFAULT_PAGINATION.limit;
  const page = Number(params.page) || DEFAULT_PAGINATION.page;
  const skip = (page - 1) * limit;

  const filter = {};
  if (search) {
    filter.name = {
      $regex: search,
      $options: "i",
    };
  }

  if (params.category) {
    if (!mongoose.Types.ObjectId.isValid(params.category)) {
      throw appError.createError(FAIL, "Invalid Category Id", 400);
    }
    filter.category = params.category;
  }

  const [totalSubCategories, subCategories] = await Promise.all([
    SubCategory.countDocuments(filter),
    SubCategory.find(filter, { __v: false })
      .limit(limit)
      .skip(skip),
  ]);

  const totalPages = Math.ceil(totalSubCategories / limit);

  return {
    subCategories,
    pagination: {
      count: totalSubCategories,
      page,
      limit,
      totalPages,
    },
  };
};

//================ VIEW SUB CATEGORY SERVICE

const viewSubCategoryService = async (req) => {
  const { sub_category_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(sub_category_id)) {
    throw appError.createError(FAIL, "Invalid Sub Category Id", 400);
  }

  const subCategory =
    await SubCategory.findById(sub_category_id).populate("category");

  if (!subCategory) {
    throw appError.createError(FAIL, "Sub Category Not Found", 404);
  }

  return subCategory;
};

//================ CREATE SUB CATEGORY SERVICE

const createSubCategoryService = async (req) => {
  const { name, category } = req.body;

  if (!mongoose.Types.ObjectId.isValid(category)) {
    throw appError.createError(FAIL, "Invalid Category Id", 400);
  }

  const categoryExists = await Category.findById(category);

  if (!categoryExists) {
    throw appError.createError(FAIL, "Category Not Found", 404);
  }

  const slug = slugify(name, { lower: true, trim: true });

  const checkSubCategory = await SubCategory.findOne({ name, category });

  if (checkSubCategory) {
    throw appError.createError(
      FAIL,
      "This Sub Category Already Exist In This Category",
      409,
    );
  }

  const newSubCategory = new SubCategory({
    name,
    slug,
    category,
  });

  await newSubCategory.save();
  const subCategory = newSubCategory.toObject();
  delete subCategory.__v;

  return subCategory;
};

//================ UPDATE SUB CATEGORY SERVICE

const updateSubCategoryService = async (req) => {
  const { sub_category_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(sub_category_id)) {
    throw appError.createError(FAIL, "Invalid Sub Category Id", 400);
  }

  const subCategory = await SubCategory.findById(sub_category_id);

  if (!subCategory) {
    throw appError.createError(FAIL, "Sub Category Not Found", 404);
  }

  const { name, category } = req.body;

  if (category) {
    if (!mongoose.Types.ObjectId.isValid(category)) {
      throw appError.createError(FAIL, "Invalid Category Id", 400);
    }

    const categoryExists = await Category.findById(category);

    if (!categoryExists) {
      throw appError.createError(FAIL, "Category Not Found", 404);
    }

    subCategory.category = category;
  }

  if (name) {
    const slug = slugify(name, {
      lower: true,
      trim: true,
    });
    subCategory.name = name;
    subCategory.slug = slug;
  }

  await subCategory.save();

  return subCategory;
};

//================ DELETE SUB CATEGORY SERVICE

const deleteSubCategoryService = async (req) => {
  const { sub_category_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(sub_category_id)) {
    throw appError.createError(FAIL, "Invalid Sub Category Id", 400);
  }

  const subCategory = await SubCategory.findByIdAndDelete(sub_category_id);

  if (!subCategory) {
    throw appError.createError(FAIL, "Sub Category Not Found", 404);
  }

  return { message: "Sub Category Deleted Successfully" };
};

module.exports = {
  createSubCategoryService,
  viewSubCategoryService,
  getAllSubCategoriesService,
  updateSubCategoryService,
  deleteSubCategoryService,
};
