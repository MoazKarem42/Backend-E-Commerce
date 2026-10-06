const { body } = require("express-validator");

const createAboutValidator = [
  body("title")
    .notEmpty()
    .withMessage("Title Is Required")
    .trim()
    .isLength({ min: 2 })
    .withMessage("Title Must Be At Least 2 Characters")
    .isLength({ max: 100 })
    .withMessage("Title Must Be Less Than 100 Characters"),
  body("description")
    .notEmpty()
    .withMessage("Description Is Required")
    .trim()
    .isLength({ min: 5 })
    .withMessage("Description Must Be At Least 5 Characters"),
];

const updateAboutValidator = [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Title Must Be At Least 2 Characters")
    .isLength({ max: 100 })
    .withMessage("Title Must Be Less Than 100 Characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ min: 5 })
    .withMessage("Description Must Be At Least 5 Characters"),
];

const updateAllAboutValidator = [
  body().custom((value, { req }) => {
    const documents = Array.isArray(req.body)
      ? req.body
      : req.body?.documents;

    if (!Array.isArray(documents) || documents.length !== 3) {
      throw new Error(
        "About page must contain exactly 3 documents with title and description"
      );
    }

    for (let i = 0; i < documents.length; i++) {
      const doc = documents[i];
      if (!doc || typeof doc !== "object") {
        throw new Error(`Document at index ${i} is invalid`);
      }
      if (!doc.title || typeof doc.title !== "string" || doc.title.trim().length < 2) {
        throw new Error(`Document at index ${i} must have a valid title (at least 2 characters)`);
      }
      if (!doc.description || typeof doc.description !== "string" || doc.description.trim().length < 5) {
        throw new Error(`Document at index ${i} must have a valid description (at least 5 characters)`);
      }
    }

    return true;
  }),
];

module.exports = {
  createAboutValidator,
  updateAboutValidator,
  updateAllAboutValidator,
};
