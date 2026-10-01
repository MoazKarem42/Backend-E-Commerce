require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./src/app");

const connectDB = async () => {
  try {
    if (mongoose.connection.readyState >= 1) {
      console.log("Already connected");
      return;
    }

    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.DB_URL);
    console.log(" MongoDB Connected Successfully ✔✔");
  } catch (error) {
    console.error(" MongoDB Connection Failed: ❌❌", error.message);
    process.exit(1);
  }
};

connectDB().then(() => {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});