const bcrypt = require("bcryptjs");
const slugify = require("slugify");
const User = require("../../src/models/users.model");
const generateToken = require("../../src/utils/generate.token");
const { SALT_ROUNDS } = require("../../src/utils/constants");
const { USER, ADMIN, MANAGER } = require("../../src/utils/roles");

// ========================================

let userSeq = 0;

const nextSeq = () => {
  userSeq += 1;
  return userSeq;
};

const buildUserPayload = (overrides = {}) => {
  const seq = nextSeq();
  const name = overrides.name || `User ${seq}`;
  return {
    name,
    email: `user${seq}@example.com`,
    phone: `010${String(10000000 + seq).slice(-8)}`,
    password: "Password123",
    ...overrides,
  };
};

const createUser = async (overrides = {}) => {
  const plainPassword = overrides.password || "Password123";
  const payload = buildUserPayload(overrides);
  const hashedPassword = await bcrypt.hash(plainPassword, SALT_ROUNDS);
  // generate new user each one with different email and phone
  const user = await User.create({
    name: payload.name,
    slug: overrides.slug || slugify(payload.name, { lower: true, trim: true }),
    email: payload.email,
    phone: payload.phone,
    password: hashedPassword,
    role: overrides.role || USER,
    active: overrides.active !== undefined ? overrides.active : true,
    addresses: overrides.addresses || [],
    wishList: overrides.wishList || [],
    ...(overrides.profileImg !== undefined && {
      profileImg: overrides.profileImg,
    }),
    ...(overrides.passwordResetCode !== undefined && {
      passwordResetCode: overrides.passwordResetCode,
    }),
    ...(overrides.passwordResetExpires !== undefined && {
      passwordResetExpires: overrides.passwordResetExpires,
    }),
    ...(overrides.resetCodeVerified !== undefined && {
      resetCodeVerified: overrides.resetCodeVerified,
    }),
  });

  const token = await generateToken(user);

  return { user, token, plainPassword };
};

// helpers to change user status

const createAdmin = (overrides = {}) =>
  createUser({ role: ADMIN, name: `Admin ${nextSeq()}`, ...overrides });

const createManager = (overrides = {}) =>
  createUser({ role: MANAGER, name: `Manager ${nextSeq()}`, ...overrides });

const createInactiveUser = (overrides = {}) =>
  createUser({ active: false, ...overrides });



const buildAddressPayload = (overrides = {}) => {
  const seq = nextSeq();
  return {
    alias: `Home ${seq}`,
    details: `${seq} Nile Corniche St`,
    phone: `011${String(20000000 + seq).slice(-8)}`,
    city: "Cairo",
    postalCode: "11511",
    ...overrides,
  };
};


// =================================

module.exports = {
  buildUserPayload,
  buildAddressPayload,
  createUser,
  createAdmin,
  createManager,
  createInactiveUser,
};
