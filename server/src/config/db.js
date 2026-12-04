import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(
      process.env.MONGO_URI,
      { serverSelectionTimeoutMS: 15000 }
    );

    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    console.error("Connection error:", error.message);
    console.error("Error name:", error.name);
    console.error("Error code:", error.code);
    console.error("Full error:", error);
    process.exit(1);
  }
};

export default connectDB;