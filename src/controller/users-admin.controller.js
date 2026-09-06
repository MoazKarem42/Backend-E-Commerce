const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");

const {
  getAllUsersService,
  deleteUserService,
  updateUserRoleService,
  updateUserService,
  viewUserService,
} = require("../services/user-admin.service");

//=================================

const getAllUsers = asyncErrorWrapper(async (req, res) => {
  const { users, pagination } = await getAllUsersService(req);

  return res.json({
    status: SUCCESS,
    data: users,
    pagination,
  });
});

//=================================

const deleteUser = asyncErrorWrapper(async (req, res) => {
  const data = await deleteUserService(req);

  return res.json({ status: SUCCESS, data });
});

//=================================

const updateUserRole = asyncErrorWrapper(async (req, res) => {
  const user = await updateUserRoleService(req);

  return res.json({ status: SUCCESS, data: user });
});

//=================================

const viewUser = asyncErrorWrapper(async (req, res) => {
  const user = await viewUserService(req);

  return res.json({ status: SUCCESS, data: user });
});

//=================================

const updateUser = asyncErrorWrapper(async (req, res) => {
  const user = await updateUserService(req);

  return res.json({ status: SUCCESS, data: user });
});

module.exports = {
  getAllUsers,
  deleteUser,
  updateUserRole,
  viewUser,
  updateUser,
};
