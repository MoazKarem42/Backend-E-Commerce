const { Schema, model } = require("mongoose");

const brandSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      minLength: [2, "Brand Name Must Be 2 Char At least"],
      maxLength: [50, "Brand Name Must Be Less Than 50 Char"],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

const Brand = model("Brand", brandSchema);

module.exports = Brand;
