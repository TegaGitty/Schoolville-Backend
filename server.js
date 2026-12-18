import "dotenv/config";
import express from "express";

import config from "./src/helpers/config.js";
import requestLogger from "./src/middleware/requestLogger.js";
import connectToDB from "./src/Database/db.js";
import cookieParser from "cookie-parser"; 

import bookRouter from "./src/route/book.routes.js";
import userRouter from "./src/route/user.routes.js";


const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(requestLogger);

app.use("/api/books", bookRouter);
app.use("/api/users", userRouter);

const PORT = config.PORT || 8000;

const start = async () => {
  try {
    await connectToDB();

    app.listen({ port: PORT, host: "0.0.0.0" });
    console.log(`Server running at http://localhost:${PORT}`);
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

start();
