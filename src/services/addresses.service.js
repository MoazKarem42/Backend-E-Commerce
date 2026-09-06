const User = require("../models/users.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");

//================== GET ALL MY ADDRESSES SERVICE

const getMyAddressesService = async (req) => {
  const user = await User.findById(req.user._id, { addresses: 1 });

  return user.addresses;
};

//================== ADD ADDRESS SERVICE

const addAddressService = async (req) => {
  const { alias, details, phone, city, postalCode } = req.body;

  const user = await User.findById(req.user._id);

  const duplicateAlias = user.addresses.find(
    (address) => address.alias?.toLowerCase() === alias?.toLowerCase(),
  );

  if (duplicateAlias) {
    throw appError.createError(
      FAIL,
      "You Already Have An Address With This Alias",
      409,
    );
  }

  user.addresses.push({ alias, details, phone, city, postalCode });

  await user.save();

  const addedAddress = user.addresses[user.addresses.length - 1];

  return addedAddress;
};

//================== UPDATE ADDRESS SERVICE

const updateAddressService = async (req) => {
  const { address_id } = req.params;

  const user = await User.findById(req.user._id);

  const address = user.addresses.id(address_id);

  if (!address) {
    throw appError.createError(FAIL, "Address Not Found", 404);
  }

  const { alias, details, phone, city, postalCode } = req.body;

  if (alias) address.alias = alias;
  if (details) address.details = details;
  if (phone) address.phone = phone;
  if (city) address.city = city;
  if (postalCode) address.postalCode = postalCode;

  await user.save();

  return address;
};

//================== DELETE ADDRESS SERVICE

const deleteAddressService = async (req) => {
  const { address_id } = req.params;

  const user = await User.findById(req.user._id);

  const address = user.addresses.id(address_id);

  if (!address) {
    throw appError.createError(FAIL, "Address Not Found", 404);
  }

  user.addresses.pull(address_id);

  await user.save();

  return { message: "Address Deleted Successfully" };
};

module.exports = {
  getMyAddressesService,
  addAddressService,
  updateAddressService,
  deleteAddressService,
};
