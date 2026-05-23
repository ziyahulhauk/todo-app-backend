const express = require("express");

const User = require("../models/User");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/* ================= GET CURRENT USER ================= */

router.get(
  "/me",
  authMiddleware,
  async (req, res) => {
    try {
      const user = await User.findById(
        req.user.id
      ).select("-password");

      res.json({
        user,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        message: "Server Error",
      });
    }
  }
);

/* ================= UPDATE USER ================= */

router.put(
  "/update",
  authMiddleware,
  async (req, res) => {
    try {
      const {
        name,
        email,
        password,
      } = req.body;

      const user = await User.findById(
        req.user.id
      );

      if (!user) {
        return res.status(404).json({
          message: "User Not Found",
        });
      }

      user.name =
        name || user.name;

      user.email =
        email || user.email;

      // PASSWORD AUTO HASH HOGA
      if (
        password &&
        password.trim() !== ""
      ) {
        user.password = password;
      }

      await user.save();

      res.json({
        message:
          "Profile Updated Successfully",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          photo: user.photo,
        },
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        message: "Server Error",
      });
    }
  }
);

module.exports = router;