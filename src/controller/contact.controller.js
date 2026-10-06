const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");
const {
  createContactService,
  getAllContactsService,
  viewContactService,
  updateContactService,
  deleteContactService,
} = require("../services/contact.service");

// ========================== CREATE CONTACT CONTROLLER (Client)

const createContactController = asyncErrorWrapper(async (req, res) => {
  const contact = await createContactService(req);

  return res.status(201).json({
    status: SUCCESS,
    message: "Your message has been sent successfully. We will get back to you shortly.",
    data: contact,
  });
});

// ========================== GET ALL CONTACTS CONTROLLER (Admin)

const getAllContactsController = asyncErrorWrapper(async (req, res) => {
  const { contacts, pagination } = await getAllContactsService(req);

  return res.json({
    status: SUCCESS,
    data: contacts,
    pagination,
  });
});

// ========================== VIEW CONTACT CONTROLLER (Admin)

const viewContactController = asyncErrorWrapper(async (req, res) => {
  const contact = await viewContactService(req);

  return res.json({
    status: SUCCESS,
    data: contact,
  });
});

// ========================== UPDATE CONTACT CONTROLLER (Admin)

const updateContactController = asyncErrorWrapper(async (req, res) => {
  const contact = await updateContactService(req);

  return res.json({
    status: SUCCESS,
    data: contact,
  });
});

// ========================== DELETE CONTACT CONTROLLER (Admin)

const deleteContactController = asyncErrorWrapper(async (req, res) => {
  const data = await deleteContactService(req);

  return res.json({
    status: SUCCESS,
    data,
  });
});

module.exports = {
  createContactController,
  getAllContactsController,
  viewContactController,
  updateContactController,
  deleteContactController,
};
