const asyncErrorWrapper = require("../middlewares/error.middleware");
const { FAIL, SUCCESS } = require("../utils/http.status");

const {
  createCouponService,
  viewCouponService,
  getAllCouponsService,
  updateCouponService,
  deleteCouponService,
} = require("../services/coupons.service");

// ==========================

const getCouponsController = asyncErrorWrapper(async (req, res) => {
  const coupons = await getAllCouponsService(req);

  return res.json({
    status: SUCCESS,
    data: coupons,
  });
});

// ========================== VIEW COUPON CONTROLLER

const viewCouponController = asyncErrorWrapper(async (req, res) => {
  const coupon = await viewCouponService(req);

  return res.json({
    status: SUCCESS,
    data: coupon,
  });
});

// ========================== CREATE COUPON CONTROLLER

const createCouponController = asyncErrorWrapper(async (req, res) => {
  const coupon = await createCouponService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: coupon,
  });
});

// ========================== DELETE COUPON CONTROLLER

const deleteCouponController = asyncErrorWrapper(async (req, res, next) => {
  const data = await deleteCouponService(req);

  return res.json({
    status: SUCCESS,
    data,
  });
});

// ========================== UPDATE COUPON CONTROLLER

const updateCouponController = asyncErrorWrapper(async (req, res, next) => {
  const coupon = await updateCouponService(req);

  return res.json({
    status: SUCCESS,
    data: coupon,
  });
});

module.exports = {
  createCouponController,
  getCouponsController,
  viewCouponController,
  deleteCouponController,
  updateCouponController,
};
