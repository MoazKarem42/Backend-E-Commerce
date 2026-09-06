const jwt = require("jsonwebtoken");

const generateToken = async ({ email, _id, role }) => {
  const jwtToken = await jwt.sign({ email, _id, role }, process.env.JWT_SECRET_KEY, {
    expiresIn: "24h",
  });

  return jwtToken
};

module.exports = generateToken;
