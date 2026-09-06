const express = require("express");
const router = express.Router();

const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");

const allowedToMiddleware = require("../middlewares/allowed.middleare");
const { ADMIN, MANAGER } = require("../utils/roles");

const {
  createOrderController,
  getMyOrdersController,
  viewOrderController,
  cancelOrderController,
  getAllOrdersController,
  markOrderAsDeliveredController,
} = require("../controller/orders.controller");

//===============================

router.use(verifyTokenMiddleware);

router.route("/").post(createOrderController);

router.route("/my-orders").get(getMyOrdersController);

router
  .route("/admin")
  .get(allowedToMiddleware(ADMIN, MANAGER), getAllOrdersController);

router
  .route("/:order_id")
  .get(viewOrderController)
  .delete(cancelOrderController);

router
  .route("/:order_id/deliver")
  .patch(allowedToMiddleware(ADMIN, MANAGER), markOrderAsDeliveredController);

module.exports = router;
