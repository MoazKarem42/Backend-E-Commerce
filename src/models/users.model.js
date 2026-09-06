const { Schema, Types, model } = require("mongoose");
const { USER, ADMIN, MANAGER } = require("../utils/roles");

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minLength: [2, "Name must be at least 2 characters"],
      maxLength: [20, "Name must be less than 20 characters"],
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: (v) => {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        },
        message: (props) => `${props.value} is not a valid email!`,
      },
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      validate: {
        validator: (v) => {
          return /^01[0125][0-9]{8}$/.test(v);
        },
        message: (props) => `${props.value} is not a valid phone number!`,
      },
    },

    profileImg: {
      type: String,
      default: "",
    },

    password: {
      type: String,
      required: true,
      minlength: [8, "Password must be at least 8 characters"],
    },

    passwordChangedAt: {
      type: Date,
    },

    passwordResetCode: {
      type: String,
    },

    passwordResetExpires: {
      type: Date,
    },
    resetCodeVerified: {
      type: Boolean,
      default: false,
    },

    role: {
      type: String,
      enum: [USER, ADMIN, MANAGER],
      default: USER,
    },

    active: {
      type: Boolean,
      default: true,
    },

    wishList: [
      {
        type: Types.ObjectId,
        ref: "Product",
      },
    ],

    addresses: [
      {
        alias: {
          type: String,
          trim: true,
        },

        details: {
          type: String,
          trim: true,
        },

        phone: {
          type: String,
          trim: true,
        },

        city: {
          type: String,
          trim: true,
        },

        postalCode: {
          type: String,
          trim: true,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

const User = model("User", userSchema);

module.exports = User;
