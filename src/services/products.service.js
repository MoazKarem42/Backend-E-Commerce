const { Types } = require("mongoose");
const slugify = require("slugify");

const Product = require("../models/products.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { DEFAULT_PAGINATION } = require("../utils/constants");
const cloudinary = require("../config/cloudinary");

//================== GET ALL PRODUCTS SERVICE

const getAllProductsService = async (req) => {
  const params = req.query;
  const search = params.search;
  const limit = Number(params.limit) || DEFAULT_PAGINATION.limit;
  const page = Number(params.page) || DEFAULT_PAGINATION.page;
  const skip = (page - 1) * limit;

  const filter = {};

  if (params.category) {
    if (!Types.ObjectId.isValid(params.category)) {
      throw appError.createError(FAIL, "Invalid Category Id", 400);
    }
    filter.category = params.category;
  }

  if (params.brand) {
    if (!Types.ObjectId.isValid(params.brand)) {
      throw appError.createError(FAIL, "Invalid Brand Id", 400);
    }
    filter.brand = params.brand;
  }

  if (params.minPrice || params.maxPrice) {
    filter.price = {};

    if (params.minPrice) {
      filter.price.$gte = Number(params.minPrice);
    }

    if (params.maxPrice) {
      filter.price.$lte = Number(params.maxPrice);
    }
  }

  if (search) {
    filter.title = {
      $regex: search,
      $options: "i",
    };
  }

  const [totalProducts, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter, { __v: false }).limit(limit).skip(skip),
  ]);

  const totalPages = Math.ceil(totalProducts / limit);

  return {
    products,
    pagination: {
      count: totalProducts,
      page,
      limit,
      totalPages,
    },
  };
};

//================= VIEW PRODUCT SERVICE

const viewProductService = async (req) => {
  const { product_id } = req.params;

  if (!Types.ObjectId.isValid(product_id)) {
    throw appError.createError(FAIL, "Invalid Product Id", 400);
  }

  const product = await Product.findById(product_id)
    .populate("category")
    .populate("brand")
    .populate("subCategory");

  if (!product) {
    throw appError.createError(FAIL, "This Product Not Found", 404);
  }

  return product;
};

//================= CREATE PRODUCT SERVICE

const createProductService = async (req) => {
  const {
    title,
    description,
    quantity,
    sold,
    price,
    priceAfterDiscount,
    availableColors,
    category,
    subCategory,
    brand,
    ratingsAverage,
    ratingsQuantity,
  } = req.body;

  const slug = slugify(title, {
    lower: true,
    trim: true,
  });

  const existingProduct = await Product.findOne({ slug });

  if (existingProduct) {
    throw appError.createError(FAIL, "Product Already Exists", 409);
  }

  let uploadedImageCover = "";
  let uploadedImages = [];

  if (req.files?.imageCover?.[0]) {
    const uploadedImage = await cloudinary.uploader.upload(
      req.files.imageCover[0].path,
    );
    uploadedImageCover = uploadedImage.secure_url;
  }

  if (req.files?.images?.length) {
    uploadedImages = await Promise.all(
      req.files.images.map(async (file) => {
        const image = await cloudinary.uploader.upload(file.path);
        return image.secure_url;
      }),
    );
  }

  const newProduct = new Product({
    title,
    slug,
    description,
    quantity,
    sold,
    price,
    priceAfterDiscount,
    availableColors,
    imageCover: uploadedImageCover,
    images: uploadedImages,
    category,
    subCategory,
    brand,
    ratingsAverage,
    ratingsQuantity,
  });

  await newProduct.save();
  const product = newProduct.toObject();
  delete product.__v;

  return product;
};

//================= UPDATE PRODUCT SERVICE

const updateProductService = async (req) => {
  const { product_id } = req.params;

  if (!Types.ObjectId.isValid(product_id)) {
    throw appError.createError(FAIL, "Invalid Product Id", 400);
  }

  const product = await Product.findById(product_id);

  if (!product) {
    throw appError.createError(FAIL, "This Product Not Found", 404);
  }

  const simpleFields = [
    "description",
    "quantity",
    "sold",
    "price",
    "priceAfterDiscount",
    "availableColors",
    "ratingsAverage",
    "ratingsQuantity",
  ];

  const refFields = ["category", "brand", "subCategory"];

  simpleFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  });

  refFields.forEach((field) => {
    const value = req.body[field];
    if (value !== undefined) {
      if (!Types.ObjectId.isValid(value)) {
        throw appError.createError(FAIL, `Invalid ${field} Id`, 400);
      }
      product[field] = value;
    }
  });

  if (req.body.title) {
    product.title = req.body.title;
    product.slug = slugify(req.body.title, { lower: true, trim: true });
  }

  if (req.files?.imageCover?.[0]) {
    const uploadedImage = await cloudinary.uploader.upload(
      req.files.imageCover[0].path,
    );
    product.imageCover = uploadedImage.secure_url;
  }

  if (req.files?.images?.length) {
    product.images = await Promise.all(
      req.files.images.map(async (file) => {
        const image = await cloudinary.uploader.upload(file.path);
        return image.secure_url;
      }),
    );
  }

  await product.save();

  return product;
};

//================= DELETE PRODUCT SERVICE

const deleteProductService = async (req) => {
  const { product_id } = req.params;

  if (!Types.ObjectId.isValid(product_id)) {
    throw appError.createError(FAIL, "Invalid Product Id", 400);
  }

  const product = await Product.findByIdAndDelete(product_id);

  if (!product) {
    throw appError.createError(FAIL, "Product Not Found", 404);
  }

  return { message: "Product Deleted Successfully" };
};

module.exports = {
  getAllProductsService,
  viewProductService,
  createProductService,
  updateProductService,
  deleteProductService,
};
