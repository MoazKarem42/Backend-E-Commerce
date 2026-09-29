const { Schema, model } = require("mongoose");

const aboutSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

const About = model("About", aboutSchema);

module.exports = About;
