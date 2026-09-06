const { default: mongoose } = require("mongoose");
const Coupon = require("../models/coupon.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { DEFAULT_PAGINATION } = require("../utils/constants");

//================ ALL COUPONS SERVICE

const getAllCouponsService = async (req) => {
  const params = req.query;
  const search = params.search;
  const limit = params.limit || DEFAULT_PAGINATION.limit;
  const page = params.page || DEFAULT_PAGINATION.page;
  const skip = (page - 1) * limit;

  const filter = {};
  if (search) {
    filter.name = {
      $regex: search,
      $options: "i",
    };
  }

  const coupons = await Coupon.find(filter, { __v: false })
    .limit(limit)
    .skip(skip);

  return coupons;
};

//================ VIEW COUPON SERVICE

const viewCouponService = async (req) => {
  const { coupon_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(coupon_id)) {
    throw appError.createError(FAIL, "Invalid Coupon Id", 400);
  }

  const coupon = await Coupon.findById(coupon_id);

  if (!coupon) {
    throw appError.createError(FAIL, "Coupon Not Found", 404);
  }

  return coupon;
};

//================ CREATE COUPON SERVICE

const createCouponService = async (req) => {
  const { name, expire, discount } = req.body;

  const checkCouponByName = await Coupon.findOne({ name: name.toUpperCase() });

  if (checkCouponByName) {
    throw appError.createError(FAIL, "This Coupon Already Exist", 409);
  }

  const newCoupon = new Coupon({
    name,
    expire,
    discount,
  });

  await newCoupon.save();
  const coupon = newCoupon.toObject();
  delete coupon.__v;

  return coupon;
};

//================ UPDATE COUPON SERVICE

const updateCouponService = async (req) => {
  const { coupon_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(coupon_id)) {
    throw appError.createError(FAIL, "Invalid Coupon Id", 400);
  }

  const coupon = await Coupon.findById(coupon_id);

  if (!coupon) {
    throw appError.createError(FAIL, "Coupon Not Found", 404);
  }

  const { name, expire, discount } = req.body;

  if (name) {
    coupon.name = name;
  }

  if (expire) {
    coupon.expire = expire;
  }

  if (discount !== undefined) {
    coupon.discount = discount;
  }

  await coupon.save();

  return coupon;
};

//================ DELETE COUPON SERVICE

const deleteCouponService = async (req) => {
  const { coupon_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(coupon_id)) {
    throw appError.createError(FAIL, "Invalid Coupon Id", 400);
  }

  const coupon = await Coupon.findByIdAndDelete(coupon_id);

  if (!coupon) {
    throw appError.createError(FAIL, "Coupon Not Found", 404);
  }

  return { message: "Coupon Deleted Successfully" };
};

module.exports = {
  createCouponService,
  viewCouponService,
  getAllCouponsService,
  updateCouponService,
  deleteCouponService,
};
