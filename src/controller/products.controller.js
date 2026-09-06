const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");

const {
  getAllProductsService,
  viewProductService,
  createProductService,
  updateProductService,
  deleteProductService,
} = require("../services/products.service");

//================== GET ALL PRODUCTS CONTROLLER

const getAllProductsController = asyncErrorWrapper(async (req, res) => {
  const { products, pagination } = await getAllProductsService(req);

  return res.json({
    status: SUCCESS,
    data: products,
    pagination,
  });
});

//================= VIEW PRODUCT CONTROLLER

const viewProductController = asyncErrorWrapper(async (req, res) => {
  const product = await viewProductService(req);

  return res.json({ status: SUCCESS, data: product });
});

//================= CREATE PRODUCT CONTROLLER

const createProductController = asyncErrorWrapper(async (req, res) => {
  const product = await createProductService(req);

  return res.status(201).json({ status: SUCCESS, data: product });
});

//================= UPDATE PRODUCT CONTROLLER

const updateProductController = asyncErrorWrapper(async (req, res) => {
  const product = await updateProductService(req);

  return res.json({ status: SUCCESS, data: product });
});

//================= DELETE PRODUCT CONTROLLER

const deleteProductController = asyncErrorWrapper(async (req, res) => {
  const data = await deleteProductService(req);

  return res.json({ status: SUCCESS, data });
});

module.exports = {
  createProductController,
  getAllProductsController,
  viewProductController,
  updateProductController,
  deleteProductController,
};
