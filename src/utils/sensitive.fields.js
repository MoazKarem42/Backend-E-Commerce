const sensitiveFields = (newUser , token) => {
  const user = newUser.toObject();
  delete user.password;
  delete user.__v;
  user.token = token;

  return user;
};

module.exports = sensitiveFields;
