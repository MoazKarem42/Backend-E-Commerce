const asyncErrorWrapper = require("../middlewares/error.middleware");
const { FAIL, SUCCESS } = require("../utils/http.status");

const {
  createBrandService,
  viewBrandService,
  getAllBrandsService,
  updateBrandService,
  deleteBrandService,
} = require("../services/brands.service");

// ==========================

const getBrandsController = asyncErrorWrapper(async (req, res) => {
  const { brands, pagination } = await getAllBrandsService(req);

  return res.json({
    status: SUCCESS,
    data: brands,
    pagination,
  });
});

// ========================== VIEW BRAND CONTROLLER

const viewBrandController = asyncErrorWrapper(async (req, res) => {
  const brand = await viewBrandService(req);

  return res.json({
    status: SUCCESS,
    data: brand,
  });
});

// ========================== CREATE BRAND CONTROLLER

const createBrandController = asyncErrorWrapper(async (req, res) => {
  const brand = await createBrandService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: brand,
  });
});

// ========================== DELETE BRAND CONTROLLER

const deleteBrandController = asyncErrorWrapper(async (req, res, next) => {
  const data = await deleteBrandService(req);

  return res.json({
    status: SUCCESS,
    data,
  });
});

// ========================== UPDATE BRAND CONTROLLER

const updateBrandController = asyncErrorWrapper(async (req, res, next) => {
  const brand = await updateBrandService(req);

  return res.json({
    status: SUCCESS,
    data: brand,
  });
});

module.exports = {
  createBrandController,
  getBrandsController,
  viewBrandController,
  deleteBrandController,
  updateBrandController,
};
