const { Types } = require("mongoose");
const About = require("../models/about.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");

const DEFAULT_ABOUT_DOCS = [
  {
    title: "About Our Store",
    description:
      "We bring together world-class electronic engineering, authentic audiophile sound, and uncompromising customer care to deliver the best technology experience.",
  },
  {
    title: "Our Mission",
    description:
      "Our mission is to empower customers with innovative technology, transparent pricing, and dependable support every step of the way.",
  },
  {
    title: "Our Vision",
    description:
      "Our vision is to be the premier online destination for premium gadgets, smart devices, and high-fidelity audio equipment worldwide.",
  },
];

//================ GET ALL ABOUT SERVICE (3 documents)

const getAboutService = async () => {
  let aboutDocs = await About.find().sort({ createdAt: 1 });

  // If no about documents exist yet, initialize the 3 default documents
  if (aboutDocs.length === 0) {
    aboutDocs = await About.insertMany(DEFAULT_ABOUT_DOCS);
  }

  return aboutDocs;
};

//================ GET ABOUT BY ID SERVICE

const getAboutByIdService = async (req) => {
  const { about_id } = req.params;

  if (!Types.ObjectId.isValid(about_id)) {
    throw appError.createError(FAIL, "Invalid About Document Id", 400);
  }

  const about = await About.findById(about_id);

  if (!about) {
    throw appError.createError(FAIL, "About Document Not Found", 404);
  }

  return about;
};

//================ CREATE ABOUT SERVICE (Max 3 documents)

const createAboutService = async (req) => {
  const count = await About.countDocuments();

  if (count >= 3) {
    throw appError.createError(
      FAIL,
      "About page can only contain a maximum of 3 documents. Please edit or delete existing documents.",
      400
    );
  }

  const { title, description } = req.body;

  const newAbout = new About({
    title,
    description,
  });

  await newAbout.save();

  return newAbout;
};

//================ UPDATE ABOUT SERVICE (Single document by ID)

const updateAboutService = async (req) => {
  const { about_id } = req.params;

  if (!Types.ObjectId.isValid(about_id)) {
    throw appError.createError(FAIL, "Invalid About Document Id", 400);
  }

  const about = await About.findById(about_id);

  if (!about) {
    throw appError.createError(FAIL, "About Document Not Found", 404);
  }

  const { title, description } = req.body;

  if (title !== undefined) {
    about.title = title;
  }

  if (description !== undefined) {
    about.description = description;
  }

  await about.save();

  return about;
};

//================ UPDATE ALL ABOUT DOCUMENTS SERVICE (Batch update exactly 3 docs)

const updateAllAboutService = async (req) => {
  const documents = Array.isArray(req.body)
    ? req.body
    : req.body?.documents;

  if (!Array.isArray(documents) || documents.length !== 3) {
    throw appError.createError(
      FAIL,
      "Must provide exactly 3 documents with title and description",
      400
    );
  }

  await About.deleteMany({});
  const updatedDocs = await About.insertMany(
    documents.map((doc) => ({
      title: doc.title,
      description: doc.description,
    }))
  );

  return updatedDocs;
};

//================ DELETE ABOUT SERVICE

const deleteAboutService = async (req) => {
  const { about_id } = req.params;

  if (!Types.ObjectId.isValid(about_id)) {
    throw appError.createError(FAIL, "Invalid About Document Id", 400);
  }

  const about = await About.findByIdAndDelete(about_id);

  if (!about) {
    throw appError.createError(FAIL, "About Document Not Found", 404);
  }

  return { message: "About Document Deleted Successfully" };
};

module.exports = {
  getAboutService,
  getAboutByIdService,
  createAboutService,
  updateAboutService,
  updateAllAboutService,
  deleteAboutService,
};
