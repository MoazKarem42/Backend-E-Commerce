require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./src/app");

let isConnected = false;

const connectDB = async () => {
  if (isConnected || mongoose.connection.readyState >= 1) {
    return;
  }

  try {
    await mongoose.connect(process.env.DB_URL, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(" MongoDB Connected Successfully");
  } catch (error) {
    console.error(" MongoDB Connection Failed:", error.message);
    throw error; 
  }
};

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: "Database connection failed",
      statusText: "error",
      data: null,
    });
  }
});

const isProduction = process.env.NODE_ENV === "production";
const BASE_URL = isProduction
  ? process.env.PRODUCTION_BASE_URL
  : process.env.LOCAL_BASE_URL;

if (require.main === module) {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Base URL: ${BASE_URL}`);
  });
}

module.exports = app;