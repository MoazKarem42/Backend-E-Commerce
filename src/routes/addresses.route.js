const express = require("express");
const router = express.Router();

const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");
const validateMiddleware = require("../middlewares/validator");

const {
  getMyAddressesController,
  addAddressController,
  updateAddressController,
  deleteAddressController,
} = require("../controller/addresses.controller");

const { addAddressValidator } = require("../validators/addresses.validator");

//======================

router.use(verifyTokenMiddleware);

router
  .route("/")
  .get(getMyAddressesController)
  .post(addAddressValidator, validateMiddleware, addAddressController);

router
  .route("/:address_id")
  .patch(updateAddressController)
  .delete(deleteAddressController);

module.exports = router;
