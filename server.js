const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const todoRoutes = require("./routes/todoRoutes");
const authRoutes = require("./routes/authRoutes"); // 🔥 ADD THIS
// const userRoutes = require("./routes/userRoutes");


const app = express();

app.use(cors());
app.use(express.json());

// routes
app.use("/api/todos", todoRoutes);
app.use("/api/auth", authRoutes); // 🔥 ADD THIS
// app.use("/api/user", userRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(5000, () => console.log("Server running on port 5000"));
  })
  .catch(err => console.log(err));