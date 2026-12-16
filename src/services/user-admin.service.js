const { Types } = require("mongoose");
const slugify = require("slugify");
const User = require("../models/users.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { DEFAULT_PAGINATION } = require("../utils/constants");

//================== GET ALL USERS SERVICE

const getAllUsersService = async (req) => {
  const params = req.query;
  const search = params.search;
  const limit = Number(params.limit) || DEFAULT_PAGINATION.limit;
  const page = Number(params.page) || DEFAULT_PAGINATION.page;
  const skip = (page - 1) * limit;

  const filter = {};

  if (search) {
    filter.name = { $regex: search, $options: "i" };
  }

  const [count, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter, { password: 0, __v: 0 }).limit(limit).skip(skip),
  ]);

  const totalPages = Math.ceil(count / limit);

  return {
    users,
    pagination: {
      count,
      page,
      limit,
      totalPages,
    },
  };
};

//================== DELETE USER SERVICE

const deleteUserService = async (req) => {
  const { user_id } = req.params;

  if (!Types.ObjectId.isValid(user_id)) {
    throw appError.createError(FAIL, "Invalid User Id", 400);
  }

  const user = await User.findByIdAndDelete(user_id);

  if (!user) {
    throw appError.createError(FAIL, "User Not Found", 404);
  }

  return { message: "User Deleted Successfully" };
};

//================== UPDATE USER ROLE SERVICE

const updateUserRoleService = async (req) => {
  const { user_id } = req.params;
  const { role } = req.body;

  if (!Types.ObjectId.isValid(user_id)) {
    throw appError.createError(FAIL, "Invalid User Id", 400);
  }

  if (req.user._id.toString() === user_id) {
    throw appError.createError(FAIL, "You Cannot Change Your Own Role", 403);
  }

  const user = await User.findById(user_id);

  if (!user) {
    throw appError.createError(FAIL, "User Not Found", 404);
  }

  user.role = role;
  await user.save();

  const updatedUser = user.toObject();
  delete updatedUser.password;
  delete updatedUser.__v;

  return updatedUser;
};

//================== VIEW USER SERVICE

const viewUserService = async (req) => {
  const { user_id } = req.params;

  if (!Types.ObjectId.isValid(user_id)) {
    throw appError.createError(FAIL, "Invalid User Id", 400);
  }

  const user = await User.findById(user_id, { password: 0, __v: 0 });

  if (!user) {
    throw appError.createError(FAIL, "User Not Found", 404);
  }

  return user;
};

//================== UPDATE USER SERVICE (by admin)

const updateUserService = async (req) => {
  const { user_id } = req.params;

  if (!Types.ObjectId.isValid(user_id)) {
    throw appError.createError(FAIL, "Invalid User Id", 400);
  }

  const user = await User.findById(user_id);

  if (!user) {
    throw appError.createError(FAIL, "User Not Found", 404);
  }

  const { name, email, phone } = req.body;

  if (name) {
    user.name = name;
    user.slug = slugify(name, { lower: true, trim: true });
  }

  if (email && email !== user.email) {
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      throw appError.createError(FAIL, "Email Already In Use", 409);
    }
    user.email = email;
  }

  if (phone && phone !== user.phone) {
    const phoneExists = await User.findOne({ phone });
    if (phoneExists) {
      throw appError.createError(FAIL, "Phone Already In Use", 409);
    }
    user.phone = phone;
  }

  await user.save();

  const updatedUser = user.toObject();
  delete updatedUser.password;
  delete updatedUser.__v;

  return updatedUser;
};

module.exports = {
  getAllUsersService,
  deleteUserService,
  updateUserRoleService,
  viewUserService,
  updateUserService,
};
