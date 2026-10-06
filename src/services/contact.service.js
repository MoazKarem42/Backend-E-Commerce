const { Types } = require("mongoose");
const jwt = require("jsonwebtoken");
const Contact = require("../models/contact.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { DEFAULT_PAGINATION } = require("../utils/constants");

//================ CREATE CONTACT SERVICE (Client / Public or Logged-in)

const createContactService = async (req) => {
  const { name, email, phone, subject, message } = req.body;

  let userId = req.user?._id;

  // If unauthenticated via middleware but bearer token present, extract userId
  if (!userId) {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
        if (decoded?._id) {
          userId = decoded._id;
        }
      } catch (err) {
        // Silently continue as guest
      }
    }
  }

  const newContact = new Contact({
    name,
    email,
    phone,
    subject: subject || "General Inquiry",
    message,
    ...(userId && { user: userId }),
  });

  await newContact.save();

  return newContact;
};

//================ GET ALL CONTACTS SERVICE (Admin with pagination)

const getAllContactsService = async (req) => {
  const params = req.query;
  const limit = Number(params.limit) || DEFAULT_PAGINATION.limit;
  const page = Number(params.page) || DEFAULT_PAGINATION.page;
  const skip = (page - 1) * limit;

  const filter = {};

  if (params.status) {
    filter.status = params.status;
  }

  if (params.isRead !== undefined) {
    filter.isRead = params.isRead === "true" || params.isRead === true;
  }

  if (params.search) {
    filter.$or = [
      { name: { $regex: params.search, $options: "i" } },
      { email: { $regex: params.search, $options: "i" } },
      { subject: { $regex: params.search, $options: "i" } },
      { message: { $regex: params.search, $options: "i" } },
    ];
  }

  const [totalContacts, contacts] = await Promise.all([
    Contact.countDocuments(filter),
    Contact.find(filter)
      .populate("user", "name email phone")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
  ]);

  const totalPages = Math.ceil(totalContacts / limit);

  return {
    contacts,
    pagination: {
      count: totalContacts,
      page,
      limit,
      totalPages,
    },
  };
};

//================ VIEW CONTACT SERVICE (Admin)

const viewContactService = async (req) => {
  const { contact_id } = req.params;

  if (!Types.ObjectId.isValid(contact_id)) {
    throw appError.createError(FAIL, "Invalid Contact Id", 400);
  }

  const contact = await Contact.findById(contact_id).populate(
    "user",
    "name email phone"
  );

  if (!contact) {
    throw appError.createError(FAIL, "Contact Message Not Found", 404);
  }

  // Mark as read when viewed
  if (!contact.isRead) {
    contact.isRead = true;
    await contact.save();
  }

  return contact;
};

//================ UPDATE CONTACT SERVICE (Admin: status, reply, isRead, or content)

const updateContactService = async (req) => {
  const { contact_id } = req.params;

  if (!Types.ObjectId.isValid(contact_id)) {
    throw appError.createError(FAIL, "Invalid Contact Id", 400);
  }

  const contact = await Contact.findById(contact_id);

  if (!contact) {
    throw appError.createError(FAIL, "Contact Message Not Found", 404);
  }

  const { status, isRead, reply, name, email, phone, subject, message } =
    req.body;

  if (status !== undefined) contact.status = status;
  if (isRead !== undefined) contact.isRead = isRead;
  if (reply !== undefined) contact.reply = reply;
  if (name !== undefined) contact.name = name;
  if (email !== undefined) contact.email = email;
  if (phone !== undefined) contact.phone = phone;
  if (subject !== undefined) contact.subject = subject;
  if (message !== undefined) contact.message = message;

  await contact.save();

  return contact;
};

//================ DELETE CONTACT SERVICE (Admin)

const deleteContactService = async (req) => {
  const { contact_id } = req.params;

  if (!Types.ObjectId.isValid(contact_id)) {
    throw appError.createError(FAIL, "Invalid Contact Id", 400);
  }

  const contact = await Contact.findByIdAndDelete(contact_id);

  if (!contact) {
    throw appError.createError(FAIL, "Contact Message Not Found", 404);
  }

  return { message: "Contact Message Deleted Successfully" };
};

module.exports = {
  createContactService,
  getAllContactsService,
  viewContactService,
  updateContactService,
  deleteContactService,
};
