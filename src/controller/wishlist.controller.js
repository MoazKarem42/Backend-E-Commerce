const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");

const {
  getMyWishlistService,
  addToWishlistService,
  removeFromWishlistService,
} = require("../services/wishlist.service");

//=========================

const getMyWishlistController = asyncErrorWrapper(async (req, res) => {
  const wishList = await getMyWishlistService(req);

  return res.json({ status: SUCCESS, data: wishList });
});

//=========================

const addToWishlistController = asyncErrorWrapper(async (req, res) => {
  const data = await addToWishlistService(req);

  return res.status(201).json({ status: SUCCESS, data });
});

//=========================

const removeFromWishlistController = asyncErrorWrapper(async (req, res) => {
  const data = await removeFromWishlistService(req);

  return res.json({ status: SUCCESS, data });
});

//=========================

module.exports = {
  getMyWishlistController,
  addToWishlistController,
  removeFromWishlistController,
};
