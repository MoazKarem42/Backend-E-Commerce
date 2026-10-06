const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");
const {
  getSettingsService,
  createSettingsService,
  updateSettingsService,
  deleteSettingsService,
} = require("../services/settings.service");

// ========================== GET SETTINGS CONTROLLER (Public)

const getSettingsController = asyncErrorWrapper(async (req, res) => {
  const settings = await getSettingsService();

  return res.json({
    status: SUCCESS,
    data: settings,
  });
});

// ========================== CREATE SETTINGS CONTROLLER (Admin)

const createSettingsController = asyncErrorWrapper(async (req, res) => {
  const settings = await createSettingsService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: settings,
  });
});

// ========================== UPDATE SETTINGS CONTROLLER (Admin)

const updateSettingsController = asyncErrorWrapper(async (req, res) => {
  const settings = await updateSettingsService(req);

  return res.json({
    status: SUCCESS,
    data: settings,
  });
});

// ========================== DELETE / RESET SETTINGS CONTROLLER (Admin)

const deleteSettingsController = asyncErrorWrapper(async (req, res) => {
  const data = await deleteSettingsService();

  return res.json({
    status: SUCCESS,
    data,
  });
});

module.exports = {
  getSettingsController,
  createSettingsController,
  updateSettingsController,
  deleteSettingsController,
};
