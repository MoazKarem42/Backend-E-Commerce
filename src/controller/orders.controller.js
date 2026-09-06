const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");

const {
  createOrderService,
  getMyOrdersService,
  viewOrderService,
  cancelOrderService,
  getAllOrdersService,
  markOrderAsDeliveredService,
} = require("../services/orders.service");

//===============================

const createOrderController = asyncErrorWrapper(async (req, res) => {
  const order = await createOrderService(req);
  return res.status(201).json({ status: SUCCESS, data: order });
});

//===============================

const getMyOrdersController = asyncErrorWrapper(async (req, res) => {
  const { orders, pagination } = await getMyOrdersService(req);
  return res.json({ status: SUCCESS, data: orders, pagination });
});

//===============================

const viewOrderController = asyncErrorWrapper(async (req, res) => {
  const order = await viewOrderService(req);
  return res.json({ status: SUCCESS, data: order });
});

//===============================

const cancelOrderController = asyncErrorWrapper(async (req, res) => {
  const data = await cancelOrderService(req);
  return res.json({ status: SUCCESS, data });
});

//===============================

const getAllOrdersController = asyncErrorWrapper(async (req, res) => {
  const { orders, pagination } = await getAllOrdersService(req);
  return res.json({ status: SUCCESS, data: orders, pagination });
});

//===============================

const markOrderAsDeliveredController = asyncErrorWrapper(async (req, res) => {
  const order = await markOrderAsDeliveredService(req);
  return res.json({ status: SUCCESS, data: order });
});

//===============================

module.exports = {
  createOrderController,
  getMyOrdersController,
  viewOrderController,
  cancelOrderController,
  getAllOrdersController,
  markOrderAsDeliveredController,
};
