const { Schema, model, Types } = require("mongoose");

const subCategorySchema = new Schema(
  {
    category: {
      type: Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minLength: [2, "Sub Category Name Must Be 2 Char At least"],
      maxLength: [50, "Sub Category Name Must Be Less Than 50 Char"],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
  },
  { timestamps: true },
);

subCategorySchema.index(
  {
    category: 1,
    name: 1,
  },
  { unique: true },
);

const SubCategory = model("SubCategory", subCategorySchema);

module.exports = SubCategory;
