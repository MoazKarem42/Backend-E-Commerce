const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");

const {
  getMyAddressesService,
  addAddressService,
  updateAddressService,
  deleteAddressService,
} = require("../services/addresses.service");

//======================

const getMyAddressesController = asyncErrorWrapper(async (req, res) => {
  const addresses = await getMyAddressesService(req);

  return res.json({ status: SUCCESS, data: addresses });
});

//======================

const addAddressController = asyncErrorWrapper(async (req, res) => {
  const address = await addAddressService(req);

  return res.status(201).json({ status: SUCCESS, data: address });
});

//======================

const updateAddressController = asyncErrorWrapper(async (req, res) => {
  const address = await updateAddressService(req);

  return res.json({ status: SUCCESS, data: address });
});

//======================

const deleteAddressController = asyncErrorWrapper(async (req, res) => {
  const data = await deleteAddressService(req);

  return res.json({ status: SUCCESS, data });
});

module.exports = {
  getMyAddressesController,
  addAddressController,
  updateAddressController,
  deleteAddressController,
};
