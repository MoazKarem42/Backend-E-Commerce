const { Schema, model } = require("mongoose");

const aboutSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minLength: [2, "Title must be at least 2 characters"],
      maxLength: [100, "Title must be less than 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minLength: [5, "Description must be at least 5 characters"],
    },
  },
  { timestamps: true }
);

const About = model("About", aboutSchema);

module.exports = About;
