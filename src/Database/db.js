import mongoose from "mongoose";
import config from "../helpers/config.js";

const connectToDB = async () => {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.log(`Mongodb connected successfully`);
  } catch (error) {
    console.log(`Mongodb connection failed`, error);
    process.exit(1);
  }
};

export default connectToDB;