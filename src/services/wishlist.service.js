const { Types } = require("mongoose");

const User = require("../models/users.model");
const Product = require("../models/products.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");

//================== GET MY WISHLIST SERVICE

const getMyWishlistService = async (req) => {
  const user = await User.findById(req.user._id).populate(
    "wishList",
    "title imageCover price priceAfterDiscount",
  );

  return user.wishList;
};

//================== ADD TO WISHLIST SERVICE

const addToWishlistService = async (req) => {
  const { product_id } = req.params;

  if (!Types.ObjectId.isValid(product_id)) {
    throw appError.createError(FAIL, "Invalid Product Id", 400);
  }

  const productExists = await Product.findById(product_id);

  if (!productExists) {
    throw appError.createError(FAIL, "Product Not Found", 404);
  }

  const user = await User.findById(req.user._id);

  const alreadyInWishlist = user.wishList.some(
    (id) => id.toString() === product_id,
  );

  if (alreadyInWishlist) {
    throw appError.createError(FAIL, "Product Already In Your Wishlist", 409);
  }

  user.wishList.push(product_id);
  await user.save();

  return { message: "Product Added To Wishlist Successfully" };
};

//================== REMOVE FROM WISHLIST SERVICE

const removeFromWishlistService = async (req) => {
  const { product_id } = req.params;

  if (!Types.ObjectId.isValid(product_id)) {
    throw appError.createError(FAIL, "Invalid Product Id", 400);
  }

  const user = await User.findById(req.user._id);

  const existsInWishlist = user.wishList.some(
    (id) => id.toString() === product_id,
  );

  if (!existsInWishlist) {
    throw appError.createError(FAIL, "Product Not Found In Your Wishlist", 404);
  }

  user.wishList.pull(product_id);
  await user.save();

  return { message: "Product Removed From Wishlist Successfully" };
};

module.exports = {
  getMyWishlistService,
  addToWishlistService,
  removeFromWishlistService,
};
