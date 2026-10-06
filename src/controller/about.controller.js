const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");
const {
  getAboutService,
  getAboutByIdService,
  createAboutService,
  updateAboutService,
  updateAllAboutService,
  deleteAboutService,
} = require("../services/about.service");

// ========================== GET ALL ABOUT CONTROLLER (Returns 3 documents)

const getAboutController = asyncErrorWrapper(async (req, res) => {
  const about = await getAboutService();

  return res.json({
    status: SUCCESS,
    data: about,
  });
});

// ========================== GET ABOUT BY ID CONTROLLER

const getAboutByIdController = asyncErrorWrapper(async (req, res) => {
  const about = await getAboutByIdService(req);

  return res.json({
    status: SUCCESS,
    data: about,
  });
});

// ========================== CREATE ABOUT CONTROLLER

const createAboutController = asyncErrorWrapper(async (req, res) => {
  const about = await createAboutService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: about,
  });
});

// ========================== UPDATE ABOUT CONTROLLER (Single document by ID)

const updateAboutController = asyncErrorWrapper(async (req, res) => {
  const about = await updateAboutService(req);

  return res.json({
    status: SUCCESS,
    data: about,
  });
});

// ========================== UPDATE ALL ABOUT CONTROLLER (Batch update 3 documents)

const updateAllAboutController = asyncErrorWrapper(async (req, res) => {
  const about = await updateAllAboutService(req);

  return res.json({
    status: SUCCESS,
    data: about,
  });
});

// ========================== DELETE ABOUT CONTROLLER

const deleteAboutController = asyncErrorWrapper(async (req, res) => {
  const data = await deleteAboutService(req);

  return res.json({
    status: SUCCESS,
    data,
  });
});

module.exports = {
  getAboutController,
  getAboutByIdController,
  createAboutController,
  updateAboutController,
  updateAllAboutController,
  deleteAboutController,
};
