const express = require("express");
const router = express.Router();

const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");

const {
  getMyWishlistController,
  addToWishlistController,
  removeFromWishlistController,
} = require("../controller/wishlist.controller");

router.use(verifyTokenMiddleware);

//==================

router.route("/").get(getMyWishlistController);

router
  .route("/:product_id")
  .post(addToWishlistController)
  .delete(removeFromWishlistController);

module.exports = router;
