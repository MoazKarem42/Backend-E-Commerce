const { default: mongoose } = require("mongoose");
const cloudinary = require("../config/cloudinary");
const Brand = require("../models/brands.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { DEFAULT_PAGINATION } = require("../utils/constants");
const slugify = require("slugify");

//================ ALL BRANDS SERVICE

const getAllBrandsService = async (req) => {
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

  const [totalBrands, brands] = await Promise.all([
    Brand.countDocuments(filter),
    Brand.find(filter, { __v: false })
      .limit(limit)
      .skip(skip),
  ]);

  const totalPages = Math.ceil(totalBrands / limit);

  return {
    brands,
    pagination: {
      count: totalBrands,
      page,
      limit,
      totalPages,
    },
  };
};

//================ VIEW BRAND SERVICE

const viewBrandService = async (req) => {
  const { brand_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(brand_id)) {
    throw appError.createError(FAIL, "Invalid Brand Id", 400);
  }

  const brand = await Brand.findById(brand_id);

  if (!brand) {
    throw appError.createError(FAIL, "Brand Not Found", 404);
  }

  return brand;
};

//================ CREATE BRAND SERVICE

const createBrandService = async (req) => {
  const { name } = req.body;
  const slug = slugify(name, { lower: true, trim: true });

  const checkBrandByName = await Brand.findOne({ name });

  if (checkBrandByName) {
    throw appError.createError(FAIL, "This Brand Already Exist", 409);
  }

  let brandImage = "";

  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    brandImage = uploadedImage.secure_url;
  }

  const newBrand = new Brand({
    name,
    image: brandImage,
    slug,
  });

  await newBrand.save();
  const brand = newBrand.toObject();
  delete brand.__v;

  return brand;
};

//================ UPDATE BRAND SERVICE

const updateBrandService = async (req) => {
  const { brand_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(brand_id)) {
    throw appError.createError(FAIL, "Invalid Brand Id", 400);
  }

  const brand = await Brand.findById(brand_id);

  if (!brand) {
    throw appError.createError(FAIL, "Brand Not Found", 404);
  }

  const { name } = req.body;

  if (name) {
    const slug = slugify(name, {
      lower: true,
      trim: true,
    });
    brand.name = name;
    brand.slug = slug;
  }

  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    brand.image = uploadedImage.secure_url;
  }

  await brand.save();

  return brand;
};

//================ DELETE BRAND SERVICE

const deleteBrandService = async (req) => {
  const { brand_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(brand_id)) {
    throw appError.createError(FAIL, "Invalid Brand Id", 400);
  }

  const brand = await Brand.findByIdAndDelete(brand_id);

  if (!brand) {
    throw appError.createError(FAIL, "Brand Not Found", 404);
  }

  return { message: "Brand Deleted Successfully" };
};

module.exports = {
  createBrandService,
  viewBrandService,
  getAllBrandsService,
  updateBrandService,
  deleteBrandService,
};
