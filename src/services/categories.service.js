const { default: mongoose } = require("mongoose");
const cloudinary = require("../config/cloudinary");
const Category = require("../models/categories.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const slugify = require("slugify");
const { DEFAULT_PAGINATION } = require("../utils/constants");

//================ ALL CATEGORIES  SERVICE

const getAllCategoriesService = async (req) => {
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

  const [totalCategories, categories] = await Promise.all([
    Category.countDocuments(filter),
    Category.find(filter, { __v: false })
      .limit(limit)
      .skip(skip),
  ]);

  const totalPages = Math.ceil(totalCategories / limit);

  return {
    categories,
    pagination: {
      count: totalCategories,
      page,
      limit,
      totalPages,
    },
  };
};

//================ VIEW CATEGORY SERVICE

const viewCategoryService = async (req) => {
  const { category_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(category_id)) {
    throw appError.createError(FAIL, "Invalid Category Id", 400);
  }

  const category = await Category.findById(category_id);

  if (!category) {
    throw appError.createError(FAIL, "Category Not Found", 404);
  }

  return category;
};

//================ CREATE CATEGORY SERVICE

const createCategoryService = async (req) => {
  const { name, email } = req.body;
  const slug = slugify(name, { lower: true, trim: true });

  const checkCategoryByName = await Category.findOne({ name });

  if (checkCategoryByName) {
    throw appError.createError(FAIL, "This Category Already Exist", 409);
  }

  let categoryImage = "";

  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    categoryImage = uploadedImage.secure_url;
  }

  const newCategory = await new Category({
    name,
    image: categoryImage,
    slug,
  });

  await newCategory.save();
  const category = newCategory.toObject();
  delete category.__v;

  return category;
};

//================ UPDATE CATEGORY SERVICE

const updateCategoryService = async (req) => {
  const { category_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(category_id)) {
    throw appError.createError(FAIL, "Invalid Category Id", 400);
  }

  const category = await Category.findByIdAndUpdate(category_id);

  if (!category) {
    throw appError.createError(FAIL, "Category Not Found", 404);
  }

  const { name } = req.body;

  if (name) {
    const slug = slugify(name, {
      lower: true,
      trim: true,
    });
    category.name = name;
    category.slug = slug;
  }

  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    category.image = uploadedImage.secure_url;
  }

  await category.save();

  return category;
};

//================ DELETE CATEGORY SERVICE

const deleteCategoryService = async (req) => {
  const { category_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(category_id)) {
    throw appError.createError(FAIL, "Invalid Category Id", 400);
  }

  const category = await Category.findByIdAndDelete(category_id);

  if (!category) {
    throw appError.createError(FAIL, "Category Not Found", 404);
  }

  return { message: "Category Deleted Successfully" };
};

module.exports = {
  createCategoryService,
  viewCategoryService,
  getAllCategoriesService,
  updateCategoryService,
  deleteCategoryService,
};
