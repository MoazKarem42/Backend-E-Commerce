const { Schema, model } = require("mongoose");

const settingsSchema = new Schema(
  {
    email: {
      type: String,
      required: [true, "Store email is required"],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: [true, "Store phone is required"],
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Store address is required"],
      trim: true,
    },
    storeDays: {
      type: String,
      required: [true, "Store working days are required"],
      trim: true,
    },
    workingHours: {
      type: String,
      required: [true, "Store working hours are required"],
      trim: true,
    },
  },
  { timestamps: true }
);

const Settings = model("Settings", settingsSchema);

module.exports = Settings;
